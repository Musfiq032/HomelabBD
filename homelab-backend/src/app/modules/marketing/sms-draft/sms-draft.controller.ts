import { Request, Response } from 'express';
import httpStatus from 'http-status';
import { SMSDraftService } from './sms-draft.service';
import { ISMSDraft } from './sms-draft.interface';
import catchAsync from '../../../../shared/catchAsync';
import sendResponse from '../../../../shared/sendResponse';
import queryFilters from '../../../../shared/queryFilters';

const createSMSDraft = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;

  payload.createdBy = req.user?._id;

  const result = await SMSDraftService.createSMSDraft(payload);

  sendResponse<ISMSDraft>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'SMS draft create successfully!',
    data: result,
  });
});

const getAllSMSDrafts = catchAsync(async (req: Request, res: Response) => {
  const filters = queryFilters(
    req.query as Record<string, string | undefined>,
    req,
  );
  const result = await SMSDraftService.getAllSMSDrafts(
    filters.filters,
    filters.queries,
  );
  sendResponse<ISMSDraft[]>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'SMS draft retrieved successfully!',
    meta: result.meta,
    data: result.data,
  });
});

const getSingleSMSDraft = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await SMSDraftService.getSingleSMSDraft(id);

  sendResponse<ISMSDraft>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'SMS draft retrieved successfully!',
    data: result,
  });
});

const updateSMSDraft = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
  const { createdBy, ...updatedData } = req.body;
  updatedData.updatedBy = req.user?._id;
  const result = await SMSDraftService.updateSMSDraft(id, updatedData);

  sendResponse<ISMSDraft>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'SMS draft updated successfully!',
    data: result,
  });
});

const deleteSMSDraft = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await SMSDraftService.deleteSMSDraft(id);
  sendResponse<ISMSDraft>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'SMS draft deleted successfully!',
    data: result,
  });
});

export const SMSDraftController = {
  createSMSDraft,
  getAllSMSDrafts,
  getSingleSMSDraft,
  updateSMSDraft,
  deleteSMSDraft,
};
