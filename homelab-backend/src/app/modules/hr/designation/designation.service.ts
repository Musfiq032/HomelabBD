import httpStatus from 'http-status';
import { IDesignation } from './designation.interface';
import { Designation } from './designation.model';
import { IFilters, IQueries } from '../../../../interfaces/queryFilters';
import { IGenericResponse } from '../../../../interfaces/common';
import searcher from '../../../../shared/searcher';
import { designationSearchableFields } from './designation.constant';
import ApiError from '../../../../errors/ApiError';
import { Employee } from '../employee/employee.model';

const createDesignation = async (
  payload: IDesignation,
): Promise<IDesignation> => {
  const result = await Designation.create(payload);
  return result;
};

const getAllDesignations = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IDesignation[]>> => {
  const conditions = searcher(filters, designationSearchableFields);

  const { limit = 0, skip, fields, sort } = queries;

  const resultQuery = Designation.find(conditions)
    .skip(skip as number)
    .select(fields as string)
    .sort(sort)
    .limit(limit as number)
    .lean();

  const [result, total] = await Promise.all([
    resultQuery.exec(),
    Designation.countDocuments(conditions),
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

const getSingleDesignation = async (
  id: string,
): Promise<IDesignation | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await Designation.findById(id)
    .populate('createdBy', 'email name role')
    .populate('updatedBy', 'email name role');

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Designation Not found');
  }

  return result;
};

const updateDesignation = async (
  id: string,
  payload: Partial<IDesignation>,
): Promise<IDesignation | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await Designation.findById(id);

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Designation Not found');
  }

  const result = await Designation.findOneAndUpdate({ _id: id }, payload, {
    new: true,
  });

  // update department name of all employ under the department
  if (result) {
    await Employee.updateMany(
      { designation: targetedData?.name },
      { designation: result?.name },
    );
  }

  return result;
};

const deleteDesignation = async (id: string): Promise<IDesignation | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Designation id is invalid');
  }

  const result = await Designation.findOneAndDelete({ _id: id });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Designation not found');
  }
  return result;
};

export const DesignationService = {
  createDesignation,
  getAllDesignations,
  getSingleDesignation,
  updateDesignation,
  deleteDesignation,
};
