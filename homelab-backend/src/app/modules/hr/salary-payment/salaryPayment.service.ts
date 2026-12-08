import httpStatus from 'http-status';
import { Aggregate } from 'mongoose';
import { IFilters, IQueries } from '../../../../interfaces/queryFilters';
import { IGenericResponse } from '../../../../interfaces/common';
import searcher from '../../../../shared/searcher';
import generatePipeline from '../../../../shared/generatePipeline';
import ApiError from '../../../../errors/ApiError';
import { ISalaryPayment } from './salaryPayment.interface';
import { salaryPaymentSearchableFields } from './salaryPayment.constant';
import { SalaryPayment } from './salaryPayment.model';

const getTotalSalaryPayments = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<ISalaryPayment[]>> => {
  const conditions = searcher(filters, salaryPaymentSearchableFields);

  const { limit = 0, skip, fields, sort } = queries;

  const pipeline = generatePipeline(
    [],
    conditions,
    skip,
    fields,
    sort,
    limit,
    false,
    {
      // Join the salary collection to get the associated salary for each salary payment
      $lookup: {
        from: 'salaries', // The name of the  collection
        localField: 'salaryId', // Field from the salary payments collection
        foreignField: 'salaryId', // Field from the salary collection
        as: 'salaryDetails', // Name of the output array field
        pipeline: [
          {
            $project: {
              employeeId: 1,
            },
          },
        ],
      },
    },
    {
      $unwind: {
        path: '$salaryDetails', // Flatten the salary array
        preserveNullAndEmptyArrays: true, // Keep the document even if there's no match
      },
    },

    {
      // Group by payment type
      $group: {
        _id: {
          paymentType: '$paymentType',
        },
        totalAmount: { $sum: '$amount' }, // Sum of amounts
        totalEmployees: { $addToSet: '$salaryDetails.employeeId' }, // Collect unique employee  byIDs
      },
    },
    {
      // Project the final result to a more readable format and calculate the total count
      $project: {
        _id: 0,
        paymentType: '$_id.paymentType',
        totalAmount: 1,
        totalEmployees: { $size: '$totalEmployees' }, // Count unique patients
      },
    },
  );

  const aggregationPipeline: Aggregate<ISalaryPayment[]> =
    SalaryPayment.aggregate(pipeline);

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    SalaryPayment.aggregate([{ $match: conditions }, { $count: 'total' }]),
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

const getAllSalaryPayments = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<ISalaryPayment[]>> => {
  const conditions = searcher(filters, salaryPaymentSearchableFields);

  const { limit = 0, skip, fields, sort, nestedFilter } = queries;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const initialPipeline: any[] = [
    {
      $lookup: {
        from: 'salaries',
        localField: 'salaryId',
        foreignField: 'salaryId',
        as: 'salary',
        pipeline: [
          {
            $lookup: {
              from: 'employees',
              localField: 'employeeId',
              foreignField: 'employeeId',
              as: 'employee',
              pipeline: [
                {
                  $project: {
                    employeeId: 1,
                    name: 1,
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
            $unwind: {
              path: '$employee', // Flatten the employee array
              preserveNullAndEmptyArrays: true, // Keep the document even if there's no match
            },
          },
          {
            $project: {
              employee: 1,
            },
          },
        ],
      },
    },
    {
      $unwind: {
        path: '$salary', // Flatten the salary array
        preserveNullAndEmptyArrays: true, // Keep the document even if there's no match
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

  const aggregationPipeline: Aggregate<ISalaryPayment[]> =
    SalaryPayment.aggregate(pipeline);

  // Create a new pipeline without modifying the original
  const newPipelineForTotalCount = pipeline.filter(stage => {
    // Check for presence of $skip or $limit
    return !('$skip' in stage) && !('$limit' in stage);
  });
  const countPipeline = [...newPipelineForTotalCount, { $count: 'total' }];

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    SalaryPayment.aggregate(countPipeline).exec(),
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

export const SalaryPaymentService = {
  getTotalSalaryPayments,
  getAllSalaryPayments,
};
