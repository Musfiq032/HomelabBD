import { Request, Response } from 'express';
import httpStatus from 'http-status';
import { DistrictService } from './district.service';
import { IDistrict } from './district.interface';
import catchAsync from '../../../../shared/catchAsync';
import sendResponse from '../../../../shared/sendResponse';
import queryFilters from '../../../../shared/queryFilters';

const createDistrict = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;
  payload.createdBy = req.user?._id;

  const result = await DistrictService.createDistrict(payload);

  sendResponse<IDistrict>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'District create successfully!',
    data: result,
  });
});

const getAllDistricts = catchAsync(async (req: Request, res: Response) => {
  const filters = queryFilters(
    req.query as Record<string, string | undefined>,
    req,
  );
  const result = await DistrictService.getAllDistricts(
    filters.filters,
    filters.queries,
  );
  sendResponse<IDistrict[]>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'District retrieved successfully!',
    meta: result.meta,
    data: result.data,
  });
});

const getSingleDistrict = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await DistrictService.getSingleDistrict(id);

  sendResponse<IDistrict>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'District retrieved successfully!',
    data: result,
  });
});

const updateDistrict = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const updatedData = req.body;
  updatedData.updatedBy = req.user;
  const result = await DistrictService.updateDistrict(id, updatedData);

  sendResponse<IDistrict>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'District updated successfully!',
    data: result,
  });
});

const deleteDistrict = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await DistrictService.deleteDistrict(id);
  sendResponse<IDistrict>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'District deleted successfully!',
    data: result,
  });
});

export const DistrictController = {
  createDistrict,
  getAllDistricts,
  getSingleDistrict,
  updateDistrict,
  deleteDistrict,
};
