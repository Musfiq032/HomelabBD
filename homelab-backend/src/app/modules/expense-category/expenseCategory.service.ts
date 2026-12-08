import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { IGenericResponse } from '../../../interfaces/common';
import { IFilters, IQueries } from '../../../interfaces/queryFilters';
import searcher from '../../../shared/searcher';
import { IExpenseCategory } from './expenseCategory.interface';
import { ExpenseCategory } from './expenseCategory.model';
import { expenseCategorySearchableFields } from './expenseCategory.constant';

const createExpenseCategory = async (
  payload: IExpenseCategory,
): Promise<IExpenseCategory> => {
  const result = await ExpenseCategory.create(payload);
  return result;
};

const getAllExpenseCategories = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IExpenseCategory[]>> => {
  const conditions = searcher(filters, expenseCategorySearchableFields);

  const { limit = 0, skip, fields, sort } = queries;

  const resultQuery = ExpenseCategory.find(conditions)
    .skip(skip as number)
    .select(fields as string)
    .sort(sort)
    .limit(limit as number)
    .lean();

  const [result, total] = await Promise.all([
    resultQuery.exec(),
    ExpenseCategory.countDocuments(conditions),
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

const getSingleExpenseCategory = async (
  id: string,
): Promise<IExpenseCategory | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await ExpenseCategory.findById(id)
    .populate('createdBy', 'name email')
    .populate('updatedBy', 'name email');

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Expense category not found');
  }

  return result;
};

const updateExpenseCategory = async (
  id: string,
  payload: Partial<IExpenseCategory>,
): Promise<IExpenseCategory | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await ExpenseCategory.findById(id);

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Expense category not found');
  }

  const result = await ExpenseCategory.findOneAndUpdate({ _id: id }, payload, {
    new: true,
  });

  return result;
};

const deleteExpenseCategory = async (
  id: string,
): Promise<IExpenseCategory | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await ExpenseCategory.findOneAndDelete({ _id: id });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Expense category not found');
  }
  return result;
};

export const ExpenseCategoryService = {
  createExpenseCategory,
  getAllExpenseCategories,
  getSingleExpenseCategory,
  updateExpenseCategory,
  deleteExpenseCategory,
};
