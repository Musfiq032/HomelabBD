import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../../shared/catchAsync';
import sendResponse from '../../../../shared/sendResponse';
import queryFilters from '../../../../shared/queryFilters';
import { SalaryIncrementService } from './salaryIncrement.service';
import { ISalaryIncrement } from './salaryIncrement.interface';

const createSalaryIncrement = catchAsync(
  async (req: Request, res: Response) => {
    const payload = req.body;

    payload.createdBy = req.user?._id;

    const result = await SalaryIncrementService.createSalaryIncrement(payload);

    sendResponse<ISalaryIncrement>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Salary increment create successfully!',
      data: result,
    });
  },
);

const getAllSalaryIncrements = catchAsync(
  async (req: Request, res: Response) => {
    const filters = queryFilters(
      req.query as Record<string, string | undefined>,
      req,
    );
    const result = await SalaryIncrementService.getAllSalaryIncrements(
      filters.filters,
      filters.queries,
    );
    sendResponse<ISalaryIncrement[]>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Salary increment retrieved successfully!',
      meta: result.meta,
      data: result.data,
    });
  },
);

const getSingleSalaryIncrement = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await SalaryIncrementService.getSingleSalaryIncrement(id);

    sendResponse<ISalaryIncrement>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Salary increment retrieved successfully!',
      data: result,
    });
  },
);

const updateSalaryIncrement = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
    const { createdBy, employeeId, baseSalary, salary, ...updatedData } =
      req.body;
    updatedData.updatedBy = req.user?._id;
    const result = await SalaryIncrementService.updateSalaryIncrement(
      id,
      updatedData,
    );

    sendResponse<ISalaryIncrement>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Salary increment updated successfully!',
      data: result,
    });
  },
);

const deleteSalaryIncrement = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await SalaryIncrementService.deleteSalaryIncrement(id);
    sendResponse<ISalaryIncrement>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Salary increment deleted successfully!',
      data: result,
    });
  },
);

export const SalaryIncrementController = {
  createSalaryIncrement,
  getAllSalaryIncrements,
  getSingleSalaryIncrement,
  updateSalaryIncrement,
  deleteSalaryIncrement,
};
