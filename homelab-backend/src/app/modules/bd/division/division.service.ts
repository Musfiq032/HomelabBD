import httpStatus from 'http-status';
import { IDivision } from './division.interface';
import { Division } from './division.model';
import { divisionSearchableFields } from './division.constant';
import { IFilters, IQueries } from '../../../../interfaces/queryFilters';
import { IGenericResponse } from '../../../../interfaces/common';
import searcher from '../../../../shared/searcher';
import ApiError from '../../../../errors/ApiError';

const createDivision = async (payload: IDivision): Promise<IDivision> => {
  const result = await Division.create(payload);
  return result;
};

const getAllDivisions = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IDivision[]>> => {
  const conditions = searcher(filters, divisionSearchableFields);

  const { limit = 0, skip, fields, sort } = queries;

  const resultQuery = Division.find(conditions)
    .skip(skip as number)
    .select(fields as string)
    .sort(sort)
    .limit(limit as number)
    .lean();

  const [result, total] = await Promise.all([
    resultQuery.exec(),
    Division.countDocuments(conditions),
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

const getSingleDivision = async (id: string): Promise<IDivision | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await Division.findOne({ id: id })
    .populate('createdBy', 'name')
    .populate('updatedBy', 'name')
    .lean();

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Division Not found');
  }

  return result;
};

const updateDivision = async (
  id: string,
  payload: Partial<IDivision>,
): Promise<IDivision | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await Division.findOne({ id: id });

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Division Not found');
  }

  const { updatedBy } = payload;
  const updatedUserId = updatedBy?._id;
  payload.updatedBy = updatedUserId;

  const result = await Division.findOneAndUpdate({ id: id }, payload, {
    new: true,
  });

  return result;
};

const deleteDivision = async (id: string): Promise<IDivision | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Division Not found');
  }

  const targetedData = await Division.findOne({ id: id });

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Division Not found');
  }

  const result = await Division.findOneAndDelete({ id: id });
  return result;
};

export const DivisionService = {
  createDivision,
  getAllDivisions,
  getSingleDivision,
  updateDivision,
  deleteDivision,
};
