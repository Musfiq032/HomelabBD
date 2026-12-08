import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { IGenericResponse } from '../../../interfaces/common';
import { IFilters, IQueries } from '../../../interfaces/queryFilters';
import searcher from '../../../shared/searcher';
import { IService } from './service.interface';
import { Service } from './service.model';
import { serviceSearchableFields } from './service.constant';
import generatePipeline from '../../../shared/generatePipeline';
import { Aggregate } from 'mongoose';
import parseElemMatchMatchStage from '../../../shared/parseElemMatchString';
import slugify from 'slugify';

const generateUniqueSlug = async (baseSlug: string): Promise<string> => {
  let slug = slugify(baseSlug, { lower: true, strict: true });
  let exists = await Service.exists({ slug });

  let counter = 1;
  while (exists) {
    slug = `${slugify(baseSlug, { lower: true, strict: true })}-${counter}`;
    exists = await Service.exists({ slug });
    counter++;
  }

  return slug;
};

const createService = async (payload: IService): Promise<IService> => {
  const maxCode = await Service.findOne().sort('-code').exec();
  payload.code = maxCode ? maxCode.code + 1 : 1;

  // Generate and set a unique slug
  payload.slug = await generateUniqueSlug(payload.name);

  const result = (await Service.create(payload)).toObject();
  return result;
};

const getAllServices = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IService[]>> => {
  const conditions = searcher(filters, serviceSearchableFields);

  const {
    limit = 10,
    skip,
    fields,
    sort,
    nestedFilter = false,
    elemMatch = '',
  } = queries;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const initialPipeline: any[] = [
    {
      $lookup: {
        from: 'servicedivisions',
        localField: 'serviceDivision',
        foreignField: '_id',
        as: 'serviceDivision',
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
        path: '$serviceDivision',
        preserveNullAndEmptyArrays: true, // keep documents even if no match found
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
      $addFields: {
        priceVariant: {
          $sortArray: {
            input: '$priceVariant',
            sortBy: { price: 1 }, // 1 for ascending order
          },
        },
      },
    },
    {
      $project: {
        code: 1,
        rating: 1,
        ratingCount: 1,
        bookCount: 1,
        name: 1,
        slug: 1,
        sampleType: 1,
        description: 1,
        status: 1,
        price: 1,
        priceVariant: 1,
        servicePeriod: 1,
        serviceDivision: 1,
        serviceGroup: 1,
      },
    },
  ];

  // elemMatch logic
  // Expected "arrayField.subField=value"
  if (elemMatch) {
    initialPipeline.unshift(parseElemMatchMatchStage(elemMatch as string));
  }

  const pipeline = generatePipeline(
    initialPipeline,
    conditions,
    skip,
    fields,
    sort,
    limit,
    nestedFilter,
  );

  const aggregationPipeline: Aggregate<IService[]> =
    Service.aggregate(pipeline);

  // Create a new pipeline without modifying the original
  const newPipelineForTotalCount = pipeline.filter(stage => {
    // Check for presence of $skip or $limit
    return !('$skip' in stage) && !('$limit' in stage);
  });
  const countPipeline = [...newPipelineForTotalCount, { $count: 'total' }];

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    Service.aggregate(countPipeline).exec(),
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

const getSingleService = async (id: string): Promise<IService | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await Service.findById(id)
    .populate('serviceDivision', 'name')
    .populate('serviceGroup', 'name')
    .populate('createdBy', 'name phone')
    .populate('updatedBy', 'name phone');

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Service Not found');
  }

  return result;
};

const updateService = async (
  id: string,
  payload: Partial<IService>,
): Promise<IService | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await Service.findById(id);

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Service Not found');
  }

  payload.slug = await generateUniqueSlug(targetedData.name);

  const result = await Service.findOneAndUpdate({ _id: id }, payload, {
    new: true,
  });

  return result;
};

const deleteService = async (id: string): Promise<IService | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Service id is invalid');
  }
  const result = await Service.findOneAndDelete({ _id: id });
  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Service not found');
  }
  return result;
};

export const ServiceService = {
  createService,
  getAllServices,
  getSingleService,
  updateService,
  deleteService,
};
