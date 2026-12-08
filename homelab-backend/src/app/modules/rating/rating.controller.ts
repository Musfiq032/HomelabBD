import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import queryFilters from '../../../shared/queryFilters';
import sendResponse from '../../../shared/sendResponse';
import { RatingService } from './rating.service';
import { IRating } from './rating.interface';

const createRating = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;
  payload.createdBy = req.user?._id;

  const result = await RatingService.createRating(payload);

  sendResponse<IRating>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Rating create successfully!',
    data: result,
  });
});

const getAllRatings = catchAsync(async (req: Request, res: Response) => {
  const filters = queryFilters(
    req.query as Record<string, string | undefined>,
    req,
  );
  const result = await RatingService.getAllRatings(
    filters.filters,
    filters.queries,
  );
  sendResponse<IRating[]>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Rating retrieved successfully!',
    meta: result.meta,
    data: result.data,
  });
});

const getSingleRating = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await RatingService.getSingleRating(id);

  sendResponse<IRating>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Rating retrieved successfully!',
    data: result,
  });
});

const updateRating = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
  const { createdBy, ...updatedData } = req.body;
  updatedData.updatedBy = req.user?._id;
  const result = await RatingService.updateRating(id, updatedData);

  sendResponse<IRating>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Rating updated successfully!',
    data: result,
  });
});

const deleteRating = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await RatingService.deleteRating(id);
  sendResponse<IRating>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Rating deleted successfully!',
    data: result,
  });
});

export const RatingController = {
  createRating,
  getAllRatings,
  getSingleRating,
  updateRating,
  deleteRating,
};
