import { Request, Response } from 'express';
import httpStatus from 'http-status';
import { SalaryService } from './salary.service';
import { ISalary } from './salary.interface';
import catchAsync from '../../../../shared/catchAsync';
import sendResponse from '../../../../shared/sendResponse';
import queryFilters from '../../../../shared/queryFilters';
import { ISalaryPayment } from '../salary-payment/salaryPayment.interface';

const createSalary = catchAsync(async (req: Request, res: Response) => {
  const { salaryId, payments, paymentMethod, ...payload } = req.body;

  payload.createdBy = req.user?._id;

  const paymentData: Partial<ISalaryPayment> = {
    createdBy: req.user?._id,
    paymentMethod: paymentMethod,
    amount: payload.paid,
    paymentType: 'new',
    note: payload.note || '',
  };

  const result = await SalaryService.createSalary(payload, paymentData);

  sendResponse<ISalary>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Salary create successfully!',
    data: result,
  });
});

const getAllSalaries = catchAsync(async (req: Request, res: Response) => {
  const filters = queryFilters(
    req.query as Record<string, string | undefined>,
    req,
  );
  const result = await SalaryService.getAllSalaries(
    filters.filters,
    filters.queries,
  );
  sendResponse<ISalary[]>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Salary retrieved successfully!',
    meta: result.meta,
    data: result.data,
  });
});

const getSingleSalary = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await SalaryService.getSingleSalary(id);

  sendResponse<ISalary>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Salary retrieved successfully!',
    data: result,
  });
});

const deleteSalary = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await SalaryService.deleteSalary(id);
  sendResponse<ISalary>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Salary deleted successfully!',
    data: result,
  });
});

const duePaymentSalary = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const user = req.user?._id;
  const { paid, payment } = req.body;

  const updatedData: Partial<ISalary> = {
    updatedBy: user,
    paid,
  };

  // Payments collection data
  payment.salaryId = id;
  payment.amount = paid;
  payment.createdBy = user;
  payment.paymentType = 'due';

  const result = await SalaryService.duePaymentSalary(id, updatedData, payment);

  sendResponse<ISalary>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Salary due payment successfully!',
    data: result,
  });
});

const getMonthlySalaryReportSummary = catchAsync(
  async (req: Request, res: Response) => {
    const filters = queryFilters(
      req.query as Record<string, string | undefined>,
      req,
    );
    const result = await SalaryService.getMonthlySalaryReportSummary(
      filters.filters,
    );

    sendResponse<ISalary>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Monthly salary report summary retrieved successfully!',
      data: result,
    });
  },
);

const getMonthlySalaryReport = catchAsync(
  async (req: Request, res: Response) => {
    const filters = queryFilters(
      req.query as Record<string, string | undefined>,
      req,
    );
    const result = await SalaryService.getMonthlySalaryReport(
      filters.filters,
      filters.queries,
    );

    sendResponse<any>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Monthly salary report retrieved successfully!',
      meta: result.meta,
      data: result.data,
    });
  },
);

export const SalaryController = {
  createSalary,
  getAllSalaries,
  getSingleSalary,
  deleteSalary,
  duePaymentSalary,
  getMonthlySalaryReportSummary,
  getMonthlySalaryReport,
};
