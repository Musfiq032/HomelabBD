import httpStatus from 'http-status';
import { IThana } from './thana.interface';
import { Thana } from './thana.model';
import { thanaSearchableFields } from './thana.constant';
import { IFilters, IQueries } from '../../../../interfaces/queryFilters';
import { IGenericResponse } from '../../../../interfaces/common';
import searcher from '../../../../shared/searcher';
import ApiError from '../../../../errors/ApiError';

const createThana = async (payload: IThana): Promise<IThana> => {
  const result = await Thana.create(payload);
  return result;
};

const getAllThanas = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IThana[]>> => {
  const conditions = searcher(filters, thanaSearchableFields);

  const { limit = 0, skip, fields, sort } = queries;

  const resultQuery = Thana.find(conditions)
    .skip(skip as number)
    .select(fields as string)
    .sort(sort)
    .limit(limit as number)
    .lean();

  const [result, total] = await Promise.all([
    resultQuery.exec(),
    Thana.countDocuments(conditions),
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

const getSingleThana = async (id: string): Promise<IThana | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await Thana.aggregate([
    {
      $match: { id: id },
    },
    {
      $lookup: {
        from: 'districts',
        localField: 'district_id',
        foreignField: 'id',
        as: 'district',
        pipeline: [
          {
            $lookup: {
              from: 'divisions',
              localField: 'division_id',
              foreignField: 'id',
              as: 'division',
            },
          },
        ],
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
    throw new ApiError(httpStatus.NOT_FOUND, 'Thana Not found');
  }

  return result[0];
};

const getSingleThanaByName = async (name: string): Promise<IThana | null> => {
  if (!name) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await Thana.aggregate([
    {
      $match: { name: name },
    },
    {
      $lookup: {
        from: 'districts',
        localField: 'district_id',
        foreignField: 'id',
        as: 'district',
        pipeline: [
          {
            $lookup: {
              from: 'divisions',
              localField: 'division_id',
              foreignField: 'id',
              as: 'division',
            },
          },
        ],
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
    throw new ApiError(httpStatus.NOT_FOUND, 'Thana Not found');
  }

  return result[0];
};

const updateThana = async (
  id: string,
  payload: Partial<IThana>,
): Promise<IThana | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await Thana.findOne({ id: id });

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Thana Not found');
  }

  const { updatedBy } = payload;
  const updatedUserId = updatedBy?._id;
  payload.updatedBy = updatedUserId;

  const result = await Thana.findOneAndUpdate({ id: id }, payload, {
    new: true,
  });

  return result;
};

const deleteThana = async (id: string): Promise<IThana | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Thana Not found');
  }
  const result = await Thana.findOneAndDelete({ id: id });
  return result;
};

export const ThanaService = {
  createThana,
  getAllThanas,
  getSingleThana,
  getSingleThanaByName,
  updateThana,
  deleteThana,
};
