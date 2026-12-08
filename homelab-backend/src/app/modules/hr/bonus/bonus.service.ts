import httpStatus from 'http-status';
import { IBonus } from './bonus.interface';
import { Bonus } from './bonus.model';
import { IFilters, IQueries } from '../../../../interfaces/queryFilters';
import { IGenericResponse } from '../../../../interfaces/common';
import searcher from '../../../../shared/searcher';
import { bonusSearchableFields } from './bonus.constant';
import ApiError from '../../../../errors/ApiError';
import generatePipeline from '../../../../shared/generatePipeline';
import { Aggregate } from 'mongoose';
import { Employee } from '../employee/employee.model';
import { BonusList } from '../bonus-list/bonusList.model';

const createBonus = async (payload: IBonus): Promise<IBonus> => {
  const employee = await Employee.findOne({ employeeId: payload?.employeeId });

  if (!employee) {
    throw new ApiError(
      httpStatus.NOT_FOUND,
      'Please provide a valid employee id',
    );
  }
  const bonus = await BonusList.findOne({ name: payload?.bonus });

  if (!bonus) {
    throw new ApiError(
      httpStatus.NOT_FOUND,
      'Please provide a valid bonus name',
    );
  }

  const result = await Bonus.create(payload);

  return result;
};

const getAllBonuses = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IBonus[]>> => {
  const conditions = searcher(filters, bonusSearchableFields);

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
              email: 1,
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

  const aggregationPipeline: Aggregate<IBonus[]> = Bonus.aggregate(pipeline);

  // Create a new pipeline without modifying the original
  const newPipelineForTotalCount = pipeline.filter(stage => {
    // Check for presence of $skip or $limit
    return !('$skip' in stage) && !('$limit' in stage);
  });
  const countPipeline = [...newPipelineForTotalCount, { $count: 'total' }];

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    Bonus.aggregate(countPipeline).exec(),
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

const getSingleBonus = async (id: string): Promise<IBonus | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await Bonus.aggregate([
    {
      $match: { bonusId: id },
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
    throw new ApiError(httpStatus.NOT_FOUND, 'Bonus not found');
  }

  return result[0];
};

const deleteBonus = async (id: string): Promise<IBonus | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Bonus id is invalid');
  }

  const result = await Bonus.findOneAndDelete({ bonusId: id });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Bonus not found');
  }

  return result;
};

const getBonusReport = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<any[]>> => {
  const conditions = searcher(filters, bonusSearchableFields);

  const {
    limit = 0,
    skip,
    fields,
    sort,
    nestedFilter,
    include = 'all',
  } = queries;

  // Split include into an array for easy checking
  const includeData = include.toString().split(' '); // e.g., "disbursements,unpaidEmployees"

  const initialPipeline = [
    {
      $lookup: {
        from: 'employees', // The collection name for employees
        localField: 'employeeId', // Field from bonus collection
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
            amount: '$amount',
            paymentMethod: '$paymentMethod',
            bonus: '$bonus',
            bonusId: '$bonusId',
            createdAt: '$createdAt',
          },
        },
      },
    },
    { $project: { _id: 0 } },
  );

  const aggregationPipeline: Aggregate<any[]> = Bonus.aggregate(pipeline);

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
    Bonus.aggregate(countPipeline).exec(),
  ]);

  let total: any = disbursementTotal[0]?.total;
  let page = Math.ceil(disbursementTotal[0]?.total / limit);
  let data: any = {};

  // Get disbursements
  if (includeData.includes('disbursements') || includeData.includes('all')) {
    data.disbursements = result[0]?.disbursements || [];
  }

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
        baseSalary: 1,
        imgPath: 1,
        imgURL: 1,
      },
    )
      .select(fields as string)
      .sort(sort)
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
      !(includeData.includes('disbursements') || includeData.includes('all'))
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

  return {
    meta: {
      page,
      limit,
      total,
    },
    data,
  };
};

export const BonusService = {
  createBonus,
  getAllBonuses,
  getSingleBonus,
  deleteBonus,
  getBonusReport,
};
