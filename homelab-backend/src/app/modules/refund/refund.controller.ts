import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import queryFilters from '../../../shared/queryFilters';
import sendResponse from '../../../shared/sendResponse';
import { RefundService } from './refund.service';
import { IRefund } from './refund.interface';

const getTotalRefunds = catchAsync(async (req: Request, res: Response) => {
  const filters = queryFilters(
    req.query as Record<string, string | undefined>,
    req,
  );
  const result = await RefundService.getTotalRefunds(
    filters.filters,
    filters.queries,
  );
  sendResponse<IRefund[]>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Total refunds retrieved successfully!',
    meta: result.meta,
    data: result.data,
  });
});

const getAllRefunds = catchAsync(async (req: Request, res: Response) => {
  const filters = queryFilters(
    req.query as Record<string, string | undefined>,
    req,
  );
  const result = await RefundService.getAllRefunds(
    filters.filters,
    filters.queries,
  );
  sendResponse<IRefund[]>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Refunds retrieved successfully!',
    meta: result.meta,
    data: result.data,
  });
});

const getSingleRefund = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await RefundService.getSingleRefund(id);

  sendResponse<IRefund>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Refund retrieved successfully!',
    data: result,
  });
});

const updateRefund = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
  const { createdBy, ORDERID, ...updatedData } = req.body;
  updatedData.updatedBy = req.user?._id;
  const result = await RefundService.updateRefund(id, updatedData);

  sendResponse<IRefund>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Refund updated successfully!',
    data: result,
  });
});

const deleteRefund = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await RefundService.deleteRefund(id);
  sendResponse<IRefund>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Refund deleted successfully!',
    data: result,
  });
});

export const RefundController = {
  getTotalRefunds,
  getAllRefunds,
  getSingleRefund,
  updateRefund,
  deleteRefund,
};
