import httpStatus from 'http-status';
import { IDepartment } from './department.interface';
import { Department } from './department.model';
import { IFilters, IQueries } from '../../../../interfaces/queryFilters';
import { IGenericResponse } from '../../../../interfaces/common';
import searcher from '../../../../shared/searcher';
import { departmentSearchableFields } from './department.constant';
import ApiError from '../../../../errors/ApiError';
import { Employee } from '../employee/employee.model';

const createDepartment = async (payload: IDepartment): Promise<IDepartment> => {
  const result = await Department.create(payload);
  return result;
};

const getAllDepartments = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IDepartment[]>> => {
  const conditions = searcher(filters, departmentSearchableFields);

  const { limit = 0, skip, fields, sort } = queries;

  const resultQuery = Department.find(conditions)
    .skip(skip as number)
    .select(fields as string)
    .sort(sort)
    .limit(limit as number)
    .lean();

  const [result, total] = await Promise.all([
    resultQuery.exec(),
    Department.countDocuments(conditions),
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

const getSingleDepartment = async (id: string): Promise<IDepartment | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await Department.findById(id)
    .populate('createdBy', 'email name role')
    .populate('updatedBy', 'email name role');

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Department Not found');
  }

  return result;
};

const updateDepartment = async (
  id: string,
  payload: Partial<IDepartment>,
): Promise<IDepartment | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await Department.findById(id);

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Department Not found');
  }

  const result = await Department.findOneAndUpdate({ _id: id }, payload, {
    new: true,
  });

  // update department name of all employ under the department
  if (result) {
    await Employee.updateMany(
      { department: targetedData?.name },
      { department: result?.name },
    );
  }

  return result;
};

const deleteDepartment = async (id: string): Promise<IDepartment | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Department id is invalid');
  }

  const result = await Department.findOneAndDelete({ _id: id });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Department not found');
  }
  return result;
};

export const DepartmentService = {
  createDepartment,
  getAllDepartments,
  getSingleDepartment,
  updateDepartment,
  deleteDepartment,
};
