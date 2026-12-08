import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { IGenericResponse } from '../../../interfaces/common';
import { IFilters, IQueries } from '../../../interfaces/queryFilters';
import searcher from '../../../shared/searcher';
import { IPackage } from './package.interface';
import { Package } from './package.model';
import { packageSearchableFields } from './package.constant';
import { errorlogger } from '../../../shared/logger';
import generatePipeline from '../../../shared/generatePipeline';
import { Aggregate } from 'mongoose';
import fs from 'fs';
import path from 'path';
import slugify from 'slugify';

const generateUniqueSlug = async (baseSlug: string): Promise<string> => {
  let slug = slugify(baseSlug, { lower: true, strict: true });
  let exists = await Package.exists({ slug });

  let counter = 1;
  while (exists) {
    slug = `${slugify(baseSlug, { lower: true, strict: true })}-${counter}`;
    exists = await Package.exists({ slug });
    counter++;
  }

  return slug;
};

const createPackage = async (payload: IPackage): Promise<IPackage> => {
  // Generate and set a unique slug
  payload.slug = await generateUniqueSlug(payload.name);

  const result = await Package.create(payload);
  return result;
};

const getAllPackages = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IPackage[]>> => {
  const conditions = searcher(filters, packageSearchableFields);

  const { limit = 10, skip, fields, sort, nestedFilter = false } = queries;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const initialPipeline: any[] = [
    {
      $lookup: {
        from: 'hospitals',
        localField: 'hospital',
        foreignField: '_id',
        as: 'hospital',
        pipeline: [
          {
            $project: {
              code: 1,
              _id: 1,
              name: 1,
              imgURL: 1,
            },
          },
        ],
      },
    },
    {
      $unwind: {
        path: '$hospital',
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: 'servicegroups',
        localField: 'serviceGroup',
        foreignField: '_id',
        as: 'serviceGroup',
        pipeline: [
          {
            $project: {
              name: 1,
            },
          },
        ],
      },
    },
    {
      $unwind: {
        path: '$serviceGroup',
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: 'services',
        localField: 'services',
        foreignField: '_id',
        as: 'services',
        pipeline: [
          {
            $project: {
              _id: 1,
              name: 1,
              priceVariant: 1,
            },
          },
        ],
      },
    },
    {
      $addFields: {
        services: {
          $map: {
            input: '$services',
            as: 'service',
            in: {
              _id: '$$service._id',
              name: '$$service.name',
              price: {
                $let: {
                  vars: {
                    matchedPrice: {
                      $arrayElemAt: [
                        {
                          $filter: {
                            input: '$$service.priceVariant',
                            as: 'variant',
                            cond: {
                              $eq: ['$$variant.code', '$hospital.code'],
                            },
                          },
                        },
                        0,
                      ],
                    },
                  },
                  in: '$$matchedPrice.price',
                },
              },
            },
          },
        },
      },
    },
    {
      $addFields: {
        subtotal: {
          $sum: '$services.price',
        },
      },
    },
    {
      $addFields: {
        discountAmount: {
          $round: [
            {
              $divide: [
                { $multiply: ['$subtotal', '$discountPercentage'] },
                100,
              ],
            },
            2,
          ],
        },
      },
    },
    {
      $addFields: {
        total: {
          $round: [{ $subtract: ['$subtotal', '$discountAmount'] }, 2],
        },
      },
    },
    {
      $project: {
        name: 1,
        bookCount: 1,
        serviceGroup: 1,
        slug: 1,
        description: 1,
        imgURL: 1,
        services: 1,
        discountPercentage: 1,
        discountAmount: 1,
        subtotal: 1,
        total: 1,
        hospital: 1,
        status: 1,
        createdAt: 1,
      },
    },
  ];

  const pipeline = generatePipeline(
    initialPipeline,
    conditions,
    skip,
    fields,
    sort,
    limit,
    nestedFilter,
  );

  const aggregationPipeline: Aggregate<IPackage[]> =
    Package.aggregate(pipeline);

  // Create a new pipeline without modifying the original
  const newPipelineForTotalCount = pipeline.filter(stage => {
    // Check for presence of $skip or $limit
    return !('$skip' in stage) && !('$limit' in stage);
  });
  const countPipeline = [...newPipelineForTotalCount, { $count: 'total' }];

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    Package.aggregate(countPipeline).exec(),
  ]);

  const page = Math.ceil(total[0]?.total / limit);

  return {
    meta: {
      page,
      limit,
      total: total[0]?.total,
    },
    data: result,
  };
};

const getSinglePackage = async (id: string): Promise<IPackage | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await Package.findById(id)
    .populate('serviceGroup', 'name')
    .populate('services', 'name priceVariant')
    .populate('hospital', 'name imgURL code')
    .populate('createdBy', 'name')
    .populate('updatedBy', 'name')
    .lean();

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Package Not found');
  }

  return result;
};

const updatePackage = async (
  id: string,
  payload: Partial<IPackage>,
): Promise<IPackage | null> => {
  payload.slug = await generateUniqueSlug(payload.name!);

  const result = await Package.findOneAndUpdate({ _id: id }, payload, {
    new: true,
  });

  return result;
};

const deletePackage = async (id: string): Promise<IPackage | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Package id is invalid');
  }

  // Delete and retrieve hospital in one step
  const deletedPackage = await Package.findOneAndDelete({ _id: id });

  if (!deletedPackage) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Package not found');
  }

  // Check if the deletedPackage has an existing image
  if (deletedPackage.imgURL) {
    const filePath = path.resolve('public', 'uploads', deletedPackage.imgURL);

    // Delete the existing image file
    if (fs.existsSync(filePath)) {
      fs.unlink(filePath, err => {
        if (err) errorlogger.error('Error deleting file:', err);
      });
    }
  }
  return deletedPackage;
};

export const PackageService = {
  createPackage,
  getAllPackages,
  getSinglePackage,
  updatePackage,
  deletePackage,
};
