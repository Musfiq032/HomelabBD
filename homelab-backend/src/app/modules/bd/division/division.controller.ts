import { Request, Response } from 'express';
import httpStatus from 'http-status';
import { DivisionService } from './division.service';
import { IDivision } from './division.interface';
import catchAsync from '../../../../shared/catchAsync';
import sendResponse from '../../../../shared/sendResponse';
import queryFilters from '../../../../shared/queryFilters';

const createDivision = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;
  payload.createdBy = req.user?._id;

  const result = await DivisionService.createDivision(payload);

  sendResponse<IDivision>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Division create successfully!',
    data: result,
  });
});

const getAllDivisions = catchAsync(async (req: Request, res: Response) => {
  const filters = queryFilters(
    req.query as Record<string, string | undefined>,
    req,
  );
  const result = await DivisionService.getAllDivisions(
    filters.filters,
    filters.queries,
  );
  sendResponse<IDivision[]>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Division retrieved successfully!',
    meta: result.meta,
    data: result.data,
  });
});

const getSingleDivision = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await DivisionService.getSingleDivision(id);

  sendResponse<IDivision>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Division retrieved successfully!',
    data: result,
  });
});

const updateDivision = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
  const { id: divisionID, ...updatedData } = req.body;
  updatedData.updatedBy = req.user;
  const result = await DivisionService.updateDivision(id, updatedData);

  sendResponse<IDivision>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Division updated successfully!',
    data: result,
  });
});

const deleteDivision = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await DivisionService.deleteDivision(id);
  sendResponse<IDivision>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Division deleted successfully!',
    data: result,
  });
});

export const DivisionController = {
  createDivision,
  getAllDivisions,
  getSingleDivision,
  updateDivision,
  deleteDivision,
};
