import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import queryFilters from '../../../shared/queryFilters';
import sendResponse from '../../../shared/sendResponse';
import { ExpenseCategoryService } from './expenseCategory.service';
import { IExpenseCategory } from './expenseCategory.interface';

const createExpenseCategory = catchAsync(
  async (req: Request, res: Response) => {
    const payload = req.body;
    payload.createdBy = req.user?._id;

    const result = await ExpenseCategoryService.createExpenseCategory(payload);

    sendResponse<IExpenseCategory>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Expense ategory create successfully!',
      data: result,
    });
  },
);

const getAllExpenseCategories = catchAsync(
  async (req: Request, res: Response) => {
    const filters = queryFilters(
      req.query as Record<string, string | undefined>,
      req,
    );
    const result = await ExpenseCategoryService.getAllExpenseCategories(
      filters.filters,
      filters.queries,
    );
    sendResponse<IExpenseCategory[]>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Expense categories retrieved successfully !',
      meta: result.meta,
      data: result.data,
    });
  },
);

const getSingleExpenseCategory = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await ExpenseCategoryService.getSingleExpenseCategory(id);

    sendResponse<IExpenseCategory>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Expense category retrieved successfully!',
      data: result,
    });
  },
);

const updateExpenseCategory = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const updatedData = req.body;
    updatedData.updatedBy = req.user?._id;
    const result = await ExpenseCategoryService.updateExpenseCategory(
      id,
      updatedData,
    );

    sendResponse<IExpenseCategory>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Expense category updated successfully!',
      data: result,
    });
  },
);

const deleteExpenseCategory = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await ExpenseCategoryService.deleteExpenseCategory(id);
    sendResponse<IExpenseCategory>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Expense category deleted successfully!',
      data: result,
    });
  },
);

export const ExpenseCategoryController = {
  createExpenseCategory,
  getAllExpenseCategories,
  getSingleExpenseCategory,
  updateExpenseCategory,
  deleteExpenseCategory,
};
