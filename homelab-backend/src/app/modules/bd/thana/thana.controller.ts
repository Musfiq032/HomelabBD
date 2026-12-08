import { Request, Response } from 'express';
import httpStatus from 'http-status';
import { ThanaService } from './thana.service';
import { IThana } from './thana.interface';
import catchAsync from '../../../../shared/catchAsync';
import sendResponse from '../../../../shared/sendResponse';
import queryFilters from '../../../../shared/queryFilters';

const createThana = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;
  payload.createdBy = req.user?._id;

  const result = await ThanaService.createThana(payload);

  sendResponse<IThana>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Thana create successfully!',
    data: result,
  });
});

const getAllThanas = catchAsync(async (req: Request, res: Response) => {
  const filters = queryFilters(
    req.query as Record<string, string | undefined>,
    req,
  );
  const result = await ThanaService.getAllThanas(
    filters.filters,
    filters.queries,
  );
  sendResponse<IThana[]>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Thana retrieved successfully!',
    meta: result.meta,
    data: result.data,
  });
});

const getSingleThana = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await ThanaService.getSingleThana(id);

  sendResponse<IThana>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Thana retrieved successfully!',
    data: result,
  });
});

const getSingleThanaByName = catchAsync(
  async (req: Request, res: Response) => {
    const { name } = req.params;
    const result = await ThanaService.getSingleThanaByName(name);

    sendResponse<IThana>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Thana retrieved successfully!',
      data: result,
    });
  },
);

const updateThana = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const updatedData = req.body;
  updatedData.updatedBy = req.user;
  const result = await ThanaService.updateThana(id, updatedData);

  sendResponse<IThana>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Thana updated successfully!',
    data: result,
  });
});

const deleteThana = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await ThanaService.deleteThana(id);
  sendResponse<IThana>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Thana deleted successfully!',
    data: result,
  });
});

export const ThanaController = {
  createThana,
  getAllThanas,
  getSingleThana,
  getSingleThanaByName,
  updateThana,
  deleteThana,
};
