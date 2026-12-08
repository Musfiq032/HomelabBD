import httpStatus from 'http-status';
import { IFilters, IQueries } from '../../../../interfaces/queryFilters';
import { IGenericResponse } from '../../../../interfaces/common';
import searcher from '../../../../shared/searcher';
import ApiError from '../../../../errors/ApiError';
import generatePipeline from '../../../../shared/generatePipeline';
import mongoose, { Aggregate } from 'mongoose';
const ObjectId = mongoose.Types.ObjectId;
import { Employee } from '../employee/employee.model';
import { ISalaryIncrement } from './salaryIncrement.interface';
import { SalaryIncrement } from './salaryIncrement.model';
import { salaryIncrementSearchableFields } from './salaryIncrement.constant';

const createSalaryIncrement = async (
  payload: ISalaryIncrement,
): Promise<ISalaryIncrement> => {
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

  employee.salary = employee.salary + payload?.salary;
  employee.baseSalary = employee.baseSalary + payload?.baseSalary;
  await employee.save();

  const result = await SalaryIncrement.create(payload);
  return result;
};

const getAllSalaryIncrements = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<ISalaryIncrement[]>> => {
  const conditions = searcher(filters, salaryIncrementSearchableFields);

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

  const aggregationPipeline: Aggregate<ISalaryIncrement[]> =
    SalaryIncrement.aggregate(pipeline);

  // Create a new pipeline without modifying the original
  const newPipelineForTotalCount = pipeline.filter(stage => {
    // Check for presence of $skip or $limit
    return !('$skip' in stage) && !('$limit' in stage);
  });
  const countPipeline = [...newPipelineForTotalCount, { $count: 'total' }];

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    SalaryIncrement.aggregate(countPipeline).exec(),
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

const getSingleSalaryIncrement = async (
  id: string,
): Promise<ISalaryIncrement | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await SalaryIncrement.aggregate([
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

const updateSalaryIncrement = async (
  id: string,
  payload: Partial<ISalaryIncrement>,
): Promise<ISalaryIncrement | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await SalaryIncrement.findById(id);

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Salary increment Not found');
  }

  const result = await SalaryIncrement.findOneAndUpdate({ _id: id }, payload, {
    new: true,
  });

  return result;
};

const deleteSalaryIncrement = async (
  id: string,
): Promise<ISalaryIncrement | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Salary increment id is invalid');
  }

  const result = await SalaryIncrement.findOneAndDelete({ _id: id });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Salary increment not found');
  }
  return result;
};

export const SalaryIncrementService = {
  createSalaryIncrement,
  getAllSalaryIncrements,
  getSingleSalaryIncrement,
  updateSalaryIncrement,
  deleteSalaryIncrement,
};
