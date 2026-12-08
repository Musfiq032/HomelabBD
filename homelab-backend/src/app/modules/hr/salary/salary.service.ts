import httpStatus from 'http-status';
import { ISalary } from './salary.interface';
import { Salary } from './salary.model';
import { IFilters, IQueries } from '../../../../interfaces/queryFilters';
import { IGenericResponse } from '../../../../interfaces/common';
import searcher from '../../../../shared/searcher';
import { salarySearchableFields } from './salary.constant';
import ApiError from '../../../../errors/ApiError';
import generatePipeline from '../../../../shared/generatePipeline';
import { Aggregate } from 'mongoose';
import { Employee } from '../employee/employee.model';
import { ISalaryPayment } from '../salary-payment/salaryPayment.interface';
import { SalaryPayment } from '../salary-payment/salaryPayment.model';

const createSalary = async (
  payload: ISalary,
  paymentData: Partial<ISalaryPayment>,
): Promise<ISalary> => {
  const employee = await Employee.findOne({ employeeId: payload?.employeeId });

  if (!employee) {
    throw new ApiError(
      httpStatus.NOT_FOUND,
      'Please provide a valid employee id',
    );
  }

  if (employee?.salary - payload.deduction < 0) {
    throw new ApiError(
      httpStatus.NOT_FOUND,
      'Deduction amount cannot be greater than the salary!',
    );
  }

  payload.salary = employee?.salary;
  payload.netSalary = payload.salary - payload.deduction;
  payload.due = payload.netSalary - payload.paid;

  if (payload.netSalary < payload.paid) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Invalid paid amount!');
  }

  if (payload.due > 0) {
    payload.paymentStatus = 'partial-paid';
  } else {
    payload.paymentStatus = 'paid';
  }

  const result = await Salary.create(payload);

  // update payments modal
  paymentData.salaryId = result.payments as string;
  await SalaryPayment.create(paymentData);

  return result;
};

const getAllSalaries = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<ISalary[]>> => {
  const conditions = searcher(filters, salarySearchableFields);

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

  const aggregationPipeline: Aggregate<ISalary[]> = Salary.aggregate(pipeline);

  // Create a new pipeline without modifying the original
  const newPipelineForTotalCount = pipeline.filter(stage => {
    // Check for presence of $skip or $limit
    return !('$skip' in stage) && !('$limit' in stage);
  });
  const countPipeline = [...newPipelineForTotalCount, { $count: 'total' }];

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    Salary.aggregate(countPipeline).exec(),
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

const getSingleSalary = async (id: string): Promise<ISalary | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await Salary.aggregate([
    {
      $match: { salaryId: id },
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
        from: 'salarypayments',
        localField: 'salaryId',
        foreignField: 'salaryId',
        as: 'payments',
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
    throw new ApiError(httpStatus.NOT_FOUND, 'Salary not found');
  }

  return result[0];
};

const deleteSalary = async (id: string): Promise<ISalary | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Salary id is invalid');
  }

  const result = await Salary.findOneAndDelete({ salaryId: id });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Salary not found');
  }
  await SalaryPayment.deleteMany({ salaryId: result?.salaryId }); // Delete payment details

  return result;
};

const duePaymentSalary = async (
  id: string,
  payload: Partial<ISalary>,
  payment: ISalaryPayment,
): Promise<ISalary | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await Salary.findOne({ salaryId: id });

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Salary not found');
  }

  if (!(targetedData.due > 0)) {
    throw new ApiError(httpStatus.NOT_FOUND, 'No due amount found');
  }

  if (targetedData.due < payload.paid!) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Invalid paid amount!');
  }

  // due amount set
  // keep this top of total paid amount set. Otherwise it show unexpected behavior
  payload.due = parseInt((targetedData.due - payload.paid!).toFixed());

  // paid amount set
  payload.paid = targetedData.paid + payload.paid!;

  if (payload.due === 0) {
    payload.paymentStatus = 'paid';
  } else {
    payload.paymentStatus = 'partial-paid';
  }

  const paymentResult = await SalaryPayment.create(payment);

  if (!paymentResult) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Failed to create salary payment',
    );
  }

  const result = await Salary.findOneAndUpdate({ salaryId: id }, payload, {
    new: true,
  });

  return result;
};

const getMonthlySalaryReportSummary = async (filters: IFilters) => {
  const conditions = searcher(filters, salarySearchableFields);
  // Aggregate salary disbursements for the given month and year, and include employee details
  const totalSalary = await Salary.aggregate([
    { $match: conditions },
    {
      $lookup: {
        from: 'employees', // The collection name for employees
        localField: 'employeeId', // Field from Salary collection
        foreignField: 'employeeId', // Field from Employee collection
        as: 'employee', // Alias for the joined data
      },
    },
    {
      $unwind: {
        path: '$employee', // Flatten the employee array
        preserveNullAndEmptyArrays: true, // Keep the document even if there's no match
      },
    },
    {
      $group: {
        _id: null,
        totalSalary: { $sum: '$salary' },
        totalDeduction: { $sum: '$deduction' },
        netSalary: { $sum: '$netSalary' },
        paid: { $sum: '$paid' },
        due: { $sum: '$due' },
      },
    },
    { $project: { _id: 0 } },
  ]);

  return {
    ...(totalSalary[0] || {
      totalSalary: 0,
      totalDeduction: 0,
      netSalary: 0,
      paid: 0,
      due: 0,
    }),
  };
};

const getMonthlySalaryReport = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<any[]>> => {
  const conditions = searcher(filters, salarySearchableFields);

  const {
    limit = 0,
    skip,
    fields,
    sort,
    nestedFilter,
    include = 'all',
  } = queries;

  // Split include into an array for easy checking
  const includeData = include.toString().split(' '); // e.g., "disbursements,dueEmployees"

  const initialPipeline = [
    {
      $lookup: {
        from: 'employees', // The collection name for employees
        localField: 'employeeId', // Field from Salary collection
        foreignField: 'employeeId', // Field from Employee collection
        as: 'employee', // Alias for the joined data
      },
    },
    {
      $unwind: {
        path: '$employee', // Flatten the employee array
        preserveNullAndEmptyArrays: true, // Keep the document even if there's no match
      },
    },
  ];

  const pipeline = generatePipeline(
    initialPipeline,
    conditions,
    includeData.includes('unpaidEmployees') ? undefined : skip,
    fields,
    sort,
    includeData.includes('unpaidEmployees') ? 0 : limit,
    nestedFilter,
    {
      $group: {
        _id: null,
        disbursements: {
          $push: {
            employee: {
              // Include employee details in each disbursement record
              employeeId: '$employee.employeeId',
              name: '$employee.name',
              designation: '$employee.designation',
              department: '$employee.department',
              imgPath: '$employee.imgPath',
              imgURL: '$employee.imgURL',
            },
            salary: '$salary',
            deduction: '$deduction',
            netSalary: '$netSalary',
            paid: '$paid',
            due: '$due',
            paymentStatus: '$paymentStatus',
            salaryId: '$salaryId',
            createdAt: '$createdAt',
          },
        },
      },
    },
    { $project: { _id: 0 } },
  );

  const aggregationPipeline: Aggregate<any[]> = Salary.aggregate(pipeline);

  // Create a new pipeline without modifying the original
  const newPipelineForTotalCount = pipeline.filter(stage => {
    // Check if the stage does not contain $skip, $limit, $group, or $project
    const stageKeys = Object.keys(stage);
    return (
      !stageKeys.includes('$skip') &&
      !stageKeys.includes('$limit') &&
      !stageKeys.includes('$group') &&
      !stageKeys.includes('$project')
    );
  });

  const countPipeline = [...newPipelineForTotalCount, { $count: 'total' }];

  const [result, disbursementTotal] = await Promise.all([
    aggregationPipeline.exec(),
    Salary.aggregate(countPipeline).exec(),
  ]);

  let total: any = disbursementTotal[0]?.total;
  let page = Math.ceil(disbursementTotal[0]?.total / limit);
  let data: any = {};

  // Get disbursements
  if (includeData.includes('disbursements') || includeData.includes('all')) {
    data.disbursements = result[0]?.disbursements || [];
  }

  // Get unpaid employees
  // Get unpaid employees
  if (includeData.includes('unpaidEmployees') || includeData.includes('all')) {
    const allEmployees = await Employee.find(
      { status: 'active' },
      {
        employeeId: 1,
        name: 1,
        designation: 1,
        department: 1,
        salary: 1,
        imgPath: 1,
        imgURL: 1,
      },
    )
      // .skip(skip as number)
      .select(fields as string)
      .sort(sort)
      // .limit(limit as number)
      .lean();

    const disbursedEmployeeIds =
      result[0]?.disbursements.map(
        (disbursement: any) => disbursement.employee.employeeId,
      ) || [];

    const disbursedEmployeeIdsSet = new Set(disbursedEmployeeIds); // Optimize lookups
    let totalCount = 0;

    // Filter employees and calculate total count
    const filteredEmployees = allEmployees.filter(employee => {
      if (!disbursedEmployeeIdsSet.has(employee.employeeId)) {
        totalCount++;
        return true;
      }
      return false;
    });

    // Update page and total count
    if (
      !(
        includeData.includes('disbursements') ||
        includeData.includes('dueEmployees') ||
        includeData.includes('all')
      )
    ) {
      page = Math.ceil(totalCount / limit);
      total = totalCount; // Update the total document count

      // Apply pagination to the filtered employees
      const startIndex = Number(skip); // Calculate the starting index for the page
      const endIndex = startIndex + limit; // Calculate the ending index for the page

      data.unpaidEmployees = filteredEmployees.slice(startIndex, endIndex); // Paginated data
    } else {
      // If no pagination is applied, show all filtered employees
      data.unpaidEmployees = filteredEmployees;
    }
  }

  // Get due employees
  if (includeData.includes('dueEmployees') || includeData.includes('all')) {
    data.dueEmployees =
      result[0]?.disbursements.filter(
        (disbursement: any) => disbursement.due > 0,
      ) || [];
  }

  return {
    meta: {
      page,
      limit,
      total,
    },
    data,
  };
};

export const SalaryService = {
  createSalary,
  getAllSalaries,
  getSingleSalary,
  deleteSalary,
  duePaymentSalary,
  getMonthlySalaryReportSummary,
  getMonthlySalaryReport,
};
