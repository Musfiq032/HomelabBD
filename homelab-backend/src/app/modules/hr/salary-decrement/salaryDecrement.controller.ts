import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../../shared/catchAsync';
import sendResponse from '../../../../shared/sendResponse';
import queryFilters from '../../../../shared/queryFilters';
import { SalaryDecrementService } from './salaryDecrement.service';
import { ISalaryDecrement } from './salaryDecrement.interface';

const createSalaryDecrement = catchAsync(
  async (req: Request, res: Response) => {
    const payload = req.body;

    payload.createdBy = req.user?._id;

    const result = await SalaryDecrementService.createSalaryDecrement(payload);

    sendResponse<ISalaryDecrement>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Salary decrement create successfully!',
      data: result,
    });
  },
);

const getAllSalaryDecrements = catchAsync(
  async (req: Request, res: Response) => {
    const filters = queryFilters(
      req.query as Record<string, string | undefined>,
      req,
    );
    const result = await SalaryDecrementService.getAllSalaryDecrements(
      filters.filters,
      filters.queries,
    );
    sendResponse<ISalaryDecrement[]>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Salary decrement retrieved successfully!',
      meta: result.meta,
      data: result.data,
    });
  },
);

const getSingleSalaryDecrement = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await SalaryDecrementService.getSingleSalaryDecrement(id);

    sendResponse<ISalaryDecrement>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Salary decrement retrieved successfully!',
      data: result,
    });
  },
);

const updateSalaryDecrement = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
    const { createdBy, employeeId, baseSalary, salary, ...updatedData } =
      req.body;
    updatedData.updatedBy = req.user?._id;
    const result = await SalaryDecrementService.updateSalaryDecrement(
      id,
      updatedData,
    );

    sendResponse<ISalaryDecrement>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Salary decrement updated successfully!',
      data: result,
    });
  },
);

const deleteSalaryDecrement = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await SalaryDecrementService.deleteSalaryDecrement(id);
    sendResponse<ISalaryDecrement>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Salary decrement deleted successfully!',
      data: result,
    });
  },
);

export const SalaryDecrementController = {
  createSalaryDecrement,
  getAllSalaryDecrements,
  getSingleSalaryDecrement,
  updateSalaryDecrement,
  deleteSalaryDecrement,
};
