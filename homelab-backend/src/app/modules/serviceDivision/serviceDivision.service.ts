import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { IGenericResponse } from '../../../interfaces/common';
import { IFilters, IQueries } from '../../../interfaces/queryFilters';
import searcher from '../../../shared/searcher';
import { IServiceDivision } from './serviceDivision.interface';
import { ServiceDivision } from './serviceDivision.model';
import { serviceDivisionSearchableFields } from './serviceDivision.constant';

const createServiceDivision = async (
  payload: IServiceDivision,
): Promise<IServiceDivision> => {
  const result = await ServiceDivision.create(payload);
  return result;
};

const getAllServiceDivisions = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IServiceDivision[]>> => {
  const conditions = searcher(filters, serviceDivisionSearchableFields);

  const { limit = 0, skip, fields, sort } = queries;

  const resultQuery = ServiceDivision.find(conditions)
    .skip(skip as number)
    .select(fields as string)
    .select('-createdBy -createdAt -updatedBy -updatedAt')
    .sort(sort)
    .limit(limit as number)
    .lean();

  const [result, total] = await Promise.all([
    resultQuery.exec(),
    ServiceDivision.countDocuments(conditions),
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

const getSingleServiceDivision = async (
  id: string,
): Promise<IServiceDivision | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await ServiceDivision.findById(id)
    .populate('createdBy', 'name phone')
    .populate('updatedBy', 'name phone')
    .lean();

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Service division Not found');
  }

  return result;
};

const updateServiceDivision = async (
  id: string,
  payload: Partial<IServiceDivision>,
): Promise<IServiceDivision | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await ServiceDivision.findById(id);

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Service division Not found');
  }

  const result = await ServiceDivision.findOneAndUpdate({ _id: id }, payload, {
    new: true,
  });

  return result;
};

const deleteServiceDivision = async (
  id: string,
): Promise<IServiceDivision | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Service division id is invalid');
  }

  const result = await ServiceDivision.findOneAndDelete({ _id: id });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Service division not found');
  }
  return result;
};

export const ServiceDivisionService = {
  createServiceDivision,
  getAllServiceDivisions,
  getSingleServiceDivision,
  updateServiceDivision,
  deleteServiceDivision,
};
