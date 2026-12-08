import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../../shared/catchAsync';
import queryFilters from '../../../../shared/queryFilters';
import sendResponse from '../../../../shared/sendResponse';
import { SalaryPaymentService } from './salaryPayment.service';
import { ISalaryPayment } from './salaryPayment.interface';

const getTotalSalaryPayments = catchAsync(
  async (req: Request, res: Response) => {
    const filters = queryFilters(
      req.query as Record<string, string | undefined>,
      req,
    );
    const result = await SalaryPaymentService.getTotalSalaryPayments(
      filters.filters,
      filters.queries,
    );
    sendResponse<ISalaryPayment[]>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Total salary payments retrieved successfully!',
      meta: result.meta,
      data: result.data,
    });
  },
);

const getAllSalaryPayments = catchAsync(async (req: Request, res: Response) => {
  const filters = queryFilters(
    req.query as Record<string, string | undefined>,
    req,
  );
  const result = await SalaryPaymentService.getAllSalaryPayments(
    filters.filters,
    filters.queries,
  );
  sendResponse<ISalaryPayment[]>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Salary payments retrieved successfully!',
    meta: result.meta,
    data: result.data,
  });
});

export const SalaryPaymentController = {
  getTotalSalaryPayments,
  getAllSalaryPayments,
};
