import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import queryFilters from '../../../shared/queryFilters';
import sendResponse from '../../../shared/sendResponse';
import { ServiceDivisionService } from './serviceDivision.service';
import { IServiceDivision } from './serviceDivision.interface';

const createServiceDivision = catchAsync(
  async (req: Request, res: Response) => {
    const payload = req.body;

    payload.createdBy = req.user?._id;

    const result = await ServiceDivisionService.createServiceDivision(payload);

    sendResponse<IServiceDivision>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Service division create successfully!',
      data: result,
    });
  },
);

const getAllServiceDivisions = catchAsync(
  async (req: Request, res: Response) => {
    const filters = queryFilters(
      req.query as Record<string, string | undefined>,
      req,
    );
    const result = await ServiceDivisionService.getAllServiceDivisions(
      filters.filters,
      filters.queries,
    );
    sendResponse<IServiceDivision[]>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Service division retrieved successfully!',
      meta: result.meta,
      data: result.data,
    });
  },
);

const getSingleServiceDivision = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await ServiceDivisionService.getSingleServiceDivision(id);

    sendResponse<IServiceDivision>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Service division retrieved successfully!',
      data: result,
    });
  },
);

const updateServiceDivision = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
    const { createdBy, ...updatedData } = req.body;
    updatedData.updatedBy = req.user?._id;
    const result = await ServiceDivisionService.updateServiceDivision(
      id,
      updatedData,
    );

    sendResponse<IServiceDivision>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Service division updated successfully!',
      data: result,
    });
  },
);

const deleteServiceDivision = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await ServiceDivisionService.deleteServiceDivision(id);
    sendResponse<IServiceDivision>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Service division deleted successfully!',
      data: result,
    });
  },
);

export const ServiceDivisionController = {
  createServiceDivision,
  getAllServiceDivisions,
  getSingleServiceDivision,
  updateServiceDivision,
  deleteServiceDivision,
};
