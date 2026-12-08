import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import queryFilters from '../../../shared/queryFilters';
import sendResponse from '../../../shared/sendResponse';
import { ReportDispatchService } from './reportDispatch.service';
import { IReportDispatch } from './reportDispatch.interface';

const createReportDispatch = catchAsync(async (req: Request, res: Response) => {
  const { status, ...payload } = req.body;

  payload.createdBy = req.user?._id;

  const result = await ReportDispatchService.createReportDispatch(payload);

  sendResponse<IReportDispatch>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Report Dispatched successfully!',
    data: result,
  });
});

const getAllReportsDispatch = catchAsync(
  async (req: Request, res: Response) => {
    const filters = queryFilters(
      req.query as Record<string, string | undefined>,
      req,
    );
    const result = await ReportDispatchService.getAllReportsDispatch(
      filters.filters,
      filters.queries,
    );
    sendResponse<IReportDispatch[]>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Reports Dispatched successfully!',
      meta: result.meta,
      data: result.data,
    });
  },
);

const getSingleReportDispatch = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await ReportDispatchService.getSingleReportDispatch(id);

    sendResponse<IReportDispatch>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Report Dispatched retrieved successfully!',
      data: result,
    });
  },
);

const updateReportDispatch = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
  const { createdBy, ...updatedData } = req.body;
  updatedData.updatedBy = req.user?._id;
  const result = await ReportDispatchService.updateReportDispatch(
    id,
    updatedData,
  );

  sendResponse<IReportDispatch>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Report Dispatched updated successfully!',
    data: result,
  });
});

const deleteReportDispatch = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await ReportDispatchService.deleteReportDispatch(id);
  sendResponse<IReportDispatch>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Report Dispatched deleted successfully!',
    data: result,
  });
});

export const ReportDispatchController = {
  createReportDispatch,
  getAllReportsDispatch,
  getSingleReportDispatch,
  updateReportDispatch,
  deleteReportDispatch,
};
