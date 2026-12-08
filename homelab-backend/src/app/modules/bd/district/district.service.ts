import httpStatus from 'http-status';
import { IDistrict } from './district.interface';
import { District } from './district.model';
import { districtSearchableFields } from './district.constant';
import { IFilters, IQueries } from '../../../../interfaces/queryFilters';
import { IGenericResponse } from '../../../../interfaces/common';
import searcher from '../../../../shared/searcher';
import ApiError from '../../../../errors/ApiError';

const createDistrict = async (payload: IDistrict): Promise<IDistrict> => {
  const result = await District.create(payload);
  return result;
};

const getAllDistricts = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IDistrict[]>> => {
  const conditions = searcher(filters, districtSearchableFields);

  const { limit = 0, skip, fields, sort } = queries;

  const resultQuery = District.find(conditions)
    .skip(skip as number)
    .select(fields as string)
    .sort(sort)
    .limit(limit as number)
    .lean();

  const [result, total] = await Promise.all([
    resultQuery.exec(),
    District.countDocuments(conditions),
  ]);

  const page = Math.ceil(total / limit);

  return {
    meta: {
      page,
      limit,
      total,
    },
    data: result,
  };
};

const getSingleDistrict = async (id: string): Promise<IDistrict | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await District.aggregate([
    {
      $match: { id: id },
    },
    {
      $lookup: {
        from: 'divisions',
        localField: 'division_id',
        foreignField: 'id',
        as: 'division',
      },
    },
    {
      $lookup: {
        from: 'users',
        localField: 'createdBy',
        foreignField: '_id',
        as: 'createdBy',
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
      $lookup: {
        from: 'users',
        localField: 'updatedBy',
        foreignField: '_id',
        as: 'updatedBy',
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
      $limit: 1, // Limit to only retrieve one document
    },
  ]).exec();

  if (!result.length) {
    throw new ApiError(httpStatus.NOT_FOUND, 'District Not found');
  }

  return result[0];
};

const updateDistrict = async (
  id: string,
  payload: Partial<IDistrict>,
): Promise<IDistrict | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await District.findOne({ id: id });

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'District Not found');
  }

  const { updatedBy } = payload;
  const updatedUserId = updatedBy?._id;
  payload.updatedBy = updatedUserId;

  const result = await District.findOneAndUpdate({ id: id }, payload, {
    new: true,
  });

  return result;
};

const deleteDistrict = async (id: string): Promise<IDistrict | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'District Not found');
  }
  const result = await District.findOneAndDelete({ id: id });
  return result;
};

export const DistrictService = {
  createDistrict,
  getAllDistricts,
  getSingleDistrict,
  updateDistrict,
  deleteDistrict,
};
