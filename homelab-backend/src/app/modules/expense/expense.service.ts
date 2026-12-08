import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { IGenericResponse } from '../../../interfaces/common';
import { IFilters, IQueries } from '../../../interfaces/queryFilters';
import searcher from '../../../shared/searcher';
import { IExpense } from './expense.interface';
import { expenseSearchableFields } from './expense.constant';
import { Expense } from './expense.model';
import generatePipeline from '../../../shared/generatePipeline';
import { Aggregate } from 'mongoose';

const createExpense = async (payload: IExpense): Promise<IExpense> => {
  const result = await Expense.create(payload);
  return result;
};

const getTotalExpenses = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IExpense[]>> => {
  const conditions = searcher(filters, expenseSearchableFields);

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
      // Group by the 'purpose' field to calculate the total expense amount per purpose
      $group: {
        _id: '$purpose', // Group by the purpose field
        totalExpenseAmount: { $sum: '$amount' }, // Sum the expense amounts
      },
    },
    {
      // Project the final result to a more readable format
      $project: {
        _id: 0, // Exclude the _id field
        purpose: '$_id', // Include the purpose as a separate field
        totalExpenseAmount: 1, // Include the total expense amount in the result
      },
    },
  );

  const aggregationPipeline: Aggregate<IExpense[]> =
    Expense.aggregate(pipeline);

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    Expense.aggregate([{ $match: conditions }, { $count: 'total' }]),
  ]);

  const page = Math.ceil(total[0]?.total / limit);

  return {
    meta: {
      page,
      limit,
      total: 0,
    },
    data: result,
  };
};

const getAllExpenses = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IExpense[]>> => {
  const conditions = searcher(filters, expenseSearchableFields);

  const { limit = 0, skip, fields, sort } = queries;

  const resultQuery = Expense.find(conditions)
    .populate('createdBy', 'name email')
    .populate('updatedBy', 'name email')
    .skip(skip as number)
    .select(fields as string)
    .sort(sort)
    .limit(limit as number)
    .lean();

  const [result, total] = await Promise.all([
    resultQuery.exec(),
    Expense.countDocuments(conditions),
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

const getSingleExpense = async (id: string): Promise<IExpense | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await Expense.findById(id)
    .populate('createdBy', 'name email')
    .populate('updatedBy', 'name email')
    .lean();

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Expense Not found');
  }

  return result;
};

const updateExpense = async (
  id: string,
  payload: Partial<IExpense>,
): Promise<IExpense | null> => {
  const result = await Expense.findOneAndUpdate({ _id: id }, payload, {
    new: true,
  });

  return result;
};

const deleteExpense = async (id: string): Promise<IExpense | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Expense Not found');
  }
  const result = await Expense.findOneAndDelete({ _id: id });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Expense Not found');
  }
  
  return result;
};

export const ExpenseService = {
  createExpense,
  getTotalExpenses,
  getAllExpenses,
  getSingleExpense,
  updateExpense,
  deleteExpense,
};
