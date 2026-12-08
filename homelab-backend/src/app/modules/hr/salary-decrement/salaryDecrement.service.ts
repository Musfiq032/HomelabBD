import httpStatus from 'http-status';
import { IFilters, IQueries } from '../../../../interfaces/queryFilters';
import { IGenericResponse } from '../../../../interfaces/common';
import searcher from '../../../../shared/searcher';
import ApiError from '../../../../errors/ApiError';
import generatePipeline from '../../../../shared/generatePipeline';
import mongoose, { Aggregate } from 'mongoose';
const ObjectId = mongoose.Types.ObjectId;
import { Employee } from '../employee/employee.model';
import { ISalaryDecrement } from './salaryDecrement.interface';
import { SalaryDecrement } from './salaryDecrement.model';
import { salaryDecrementSearchableFields } from './salaryDecrement.constant';

const createSalaryDecrement = async (
  payload: ISalaryDecrement,
): Promise<ISalaryDecrement> => {
  const employee = await Employee.findOne({ employeeId: payload?.employeeId });

  if (payload?.salary <= 0 && payload?.baseSalary <= 0) {
    throw new ApiError(httpStatus.CONFLICT, 'Invalid basic or total salary');
  }

  if (!employee) {
    throw new ApiError(
      httpStatus.NOT_FOUND,
      'Please provide a valid employee id',
    );
  }

  if (employee.baseSalary < payload?.baseSalary) {
    throw new ApiError(
      httpStatus.NOT_FOUND,
      'Invalid decrement basic salary amount!',
    );
  }

  if (employee.salary < payload?.salary) {
    throw new ApiError(
      httpStatus.NOT_FOUND,
      'Invalid decrement salary amount!',
    );
  }

  employee.salary = employee.salary - payload?.salary;
  employee.baseSalary = employee.baseSalary = payload?.baseSalary;
  await employee.save();

  const result = await SalaryDecrement.create(payload);
  return result;
};

const getAllSalaryDecrements = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<ISalaryDecrement[]>> => {
  const conditions = searcher(filters, salaryDecrementSearchableFields);

  const { limit = 0, skip, fields, sort, nestedFilter } = queries;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const initialPipeline: any[] = [
    {
      $lookup: {
        from: 'employees',
        localField: 'employeeId',
        foreignField: 'employeeId',
        as: 'employee',
        pipeline: [
          {
            $project: {
              name: 1,
              contactNo: 1,
              department: 1,
              designation: 1,
              imgPath: 1,
              imgURL: 1,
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

  const aggregationPipeline: Aggregate<ISalaryDecrement[]> =
    SalaryDecrement.aggregate(pipeline);

  // Create a new pipeline without modifying the original
  const newPipelineForTotalCount = pipeline.filter(stage => {
    // Check for presence of $skip or $limit
    return !('$skip' in stage) && !('$limit' in stage);
  });
  const countPipeline = [...newPipelineForTotalCount, { $count: 'total' }];

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    SalaryDecrement.aggregate(countPipeline).exec(),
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

const getSingleSalaryDecrement = async (
  id: string,
): Promise<ISalaryDecrement | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await SalaryDecrement.aggregate([
    {
      $match: { _id: new ObjectId(id) },
    },
    {
      $lookup: {
        from: 'employees',
        localField: 'employeeId',
        foreignField: 'employeeId',
        as: 'employee',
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
              email: 1,
              role: 1,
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
              email: 1,
              role: 1,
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
    throw new ApiError(httpStatus.NOT_FOUND, 'Data Not found');
  }

  return result[0];
};

const updateSalaryDecrement = async (
  id: string,
  payload: Partial<ISalaryDecrement>,
): Promise<ISalaryDecrement | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await SalaryDecrement.findById(id);

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Salary decrement Not found');
  }

  const result = await SalaryDecrement.findOneAndUpdate({ _id: id }, payload, {
    new: true,
  });

  return result;
};

const deleteSalaryDecrement = async (
  id: string,
): Promise<ISalaryDecrement | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Salary decrement id is invalid');
  }

  const result = await SalaryDecrement.findOneAndDelete({ _id: id });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Salary decrement not found');
  }
  return result;
};

export const SalaryDecrementService = {
  createSalaryDecrement,
  getAllSalaryDecrements,
  getSingleSalaryDecrement,
  updateSalaryDecrement,
  deleteSalaryDecrement,
};
