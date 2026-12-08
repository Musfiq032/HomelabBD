import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import queryFilters from '../../../shared/queryFilters';
import sendResponse from '../../../shared/sendResponse';
import { CommissionReceivedService } from './commissionReceived.service';
import { ICommissionReceived } from './commissionReceived.interface';

const getTotalCommissionReceived = catchAsync(
  async (req: Request, res: Response) => {
    const filters = queryFilters(
      req.query as Record<string, string | undefined>,
      req,
    );
    const result = await CommissionReceivedService.getTotalCommissionReceived(
      filters.filters,
      filters.queries,
    );
    sendResponse<ICommissionReceived[]>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Total commission received retrieved successfully!',
      meta: result.meta,
      data: result.data,
    });
  },
);

const createCommissionReceived = catchAsync(
  async (req: Request, res: Response) => {
    const { status, ...payload } = req.body;

    payload.createdBy = req.user?._id;

    const result =
      await CommissionReceivedService.createCommissionReceived(payload);

    sendResponse<ICommissionReceived>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Commission received successfully!',
      data: result,
    });
  },
);

const getAllCommissionsReceived = catchAsync(
  async (req: Request, res: Response) => {
    const filters = queryFilters(
      req.query as Record<string, string | undefined>,
      req,
    );
    const result = await CommissionReceivedService.getAllCommissionsReceived(
      filters.filters,
      filters.queries,
    );
    sendResponse<ICommissionReceived[]>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Commission received successfully!',
      meta: result.meta,
      data: result.data,
    });
  },
);

const getSingleCommissionReceived = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const result =
      await CommissionReceivedService.getSingleCommissionReceived(id);

    sendResponse<ICommissionReceived>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Commission received retrieved successfully!',
      data: result,
    });
  },
);

const updateCommissionReceived = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
    const { createdBy, ...updatedData } = req.body;
    updatedData.updatedBy = req.user?._id;
    const result = await CommissionReceivedService.updateCommissionReceived(
      id,
      updatedData,
    );

    sendResponse<ICommissionReceived>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Commission received updated successfully!',
      data: result,
    });
  },
);

const deleteCommissionReceived = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await CommissionReceivedService.deleteCommissionReceived(id);
    sendResponse<ICommissionReceived>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Commission received deleted successfully!',
      data: result,
    });
  },
);

export const CommissionReceivedController = {
  getTotalCommissionReceived,
  createCommissionReceived,
  getAllCommissionsReceived,
  getSingleCommissionReceived,
  updateCommissionReceived,
  deleteCommissionReceived,
};
