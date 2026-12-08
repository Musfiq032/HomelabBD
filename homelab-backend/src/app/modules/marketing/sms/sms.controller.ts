import { Request, Response } from 'express';
import httpStatus from 'http-status';
import { SMSService } from './sms.service';
import { ISMS } from './sms.interface';
import catchAsync from '../../../../shared/catchAsync';
import queryFilters from '../../../../shared/queryFilters';
import sendResponse from '../../../../shared/sendResponse';

const createSMS = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;

  payload.createdBy = req.user?._id;

  const result = await SMSService.createSMS(payload);

  sendResponse<ISMS>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'SMS send successfully!',
    data: result,
  });
});

const getAllSMSes = catchAsync(async (req: Request, res: Response) => {
  const filters = queryFilters(
    req.query as Record<string, string | undefined>,
    req,
  );
  const result = await SMSService.getAllSMSes(filters.filters, filters.queries);
  sendResponse<ISMS[]>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'SMS retrieved successfully!',
    meta: result.meta,
    data: result.data,
  });
});

const getSingleSMS = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await SMSService.getSingleSMS(id);

  sendResponse<ISMS>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'SMS retrieved successfully!',
    data: result,
  });
});

const deleteSMS = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await SMSService.deleteSMS(id);
  sendResponse<ISMS>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'SMS deleted successfully!',
    data: result,
  });
});

export const SMSController = {
  createSMS,
  getAllSMSes,
  getSingleSMS,
  deleteSMS,
};
