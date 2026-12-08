import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import queryFilters from '../../../shared/queryFilters';
import sendResponse from '../../../shared/sendResponse';
import { ServiceGroupService } from './serviceGroup.service';
import { IServiceGroup } from './serviceGroup.interface';

const createServiceGroup = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;
  payload.createdBy = req.user?._id;

  const result = await ServiceGroupService.createServiceGroup(payload);

  sendResponse<IServiceGroup>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Service group create successfully!',
    data: result,
  });
});

const getAllServiceGroups = catchAsync(async (req: Request, res: Response) => {
  const filters = queryFilters(
    req.query as Record<string, string | undefined>,
    req,
  );
  const result = await ServiceGroupService.getAllServiceGroups(
    filters.filters,
    filters.queries,
  );
  sendResponse<IServiceGroup[]>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Service group retrieved successfully!',
    meta: result.meta,
    data: result.data,
  });
});

const getSingleServiceGroup = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await ServiceGroupService.getSingleServiceGroup(id);

    sendResponse<IServiceGroup>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Service group retrieved successfully!',
      data: result,
    });
  },
);

const updateServiceGroup = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
  const { createdBy, ...updatedData } = req.body;
  updatedData.updatedBy = req.user?._id;

  const result = await ServiceGroupService.updateServiceGroup(id, updatedData);

  sendResponse<IServiceGroup>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Service group updated successfully!',
    data: result,
  });
});

const deleteServiceGroup = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await ServiceGroupService.deleteServiceGroup(id);
  sendResponse<IServiceGroup>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Service group deleted successfully!',
    data: result,
  });
});

export const ServiceGroupController = {
  createServiceGroup,
  getAllServiceGroups,
  getSingleServiceGroup,
  updateServiceGroup,
  deleteServiceGroup,
};
