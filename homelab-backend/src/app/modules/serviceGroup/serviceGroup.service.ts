import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { IGenericResponse } from '../../../interfaces/common';
import { IFilters, IQueries } from '../../../interfaces/queryFilters';
import searcher from '../../../shared/searcher';
import { IServiceGroup } from './serviceGroup.interface';
import { ServiceGroup } from './serviceGroup.model';
import { serviceGroupSearchableFields } from './serviceGroup.constant';

const createServiceGroup = async (
  payload: IServiceGroup,
): Promise<IServiceGroup> => {
  const result = await ServiceGroup.create(payload);
  return result;
};

const getAllServiceGroups = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IServiceGroup[]>> => {
  const conditions = searcher(filters, serviceGroupSearchableFields);

  const { limit = 0, skip, fields, sort } = queries;

  const resultQuery = ServiceGroup.find(conditions)
    .skip(skip as number)
    .select(fields as string)
    .select('-createdBy -createdAt -updatedBy -updatedAt')
    .sort(sort)
    .limit(limit as number)
    .lean();

  const [result, total] = await Promise.all([
    resultQuery.exec(),
    ServiceGroup.countDocuments(conditions),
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

const getSingleServiceGroup = async (
  id: string,
): Promise<IServiceGroup | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await ServiceGroup.findById(id)
    .populate('createdBy', 'name phone')
    .populate('updatedBy', 'name phone')
    .lean();

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Service group Not found');
  }

  return result;
};

const updateServiceGroup = async (
  id: string,
  payload: Partial<IServiceGroup>,
): Promise<IServiceGroup | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await ServiceGroup.findById(id);

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Service group Not found');
  }

  const result = await ServiceGroup.findOneAndUpdate({ _id: id }, payload, {
    new: true,
  });

  return result;
};

const deleteServiceGroup = async (
  id: string,
): Promise<IServiceGroup | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Service group id is invalid');
  }
  const result = await ServiceGroup.findOneAndDelete({ _id: id });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Service group not found');
  }
  return result;
};

export const ServiceGroupService = {
  createServiceGroup,
  getAllServiceGroups,
  getSingleServiceGroup,
  updateServiceGroup,
  deleteServiceGroup,
};
