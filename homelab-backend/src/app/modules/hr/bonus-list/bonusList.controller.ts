import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../../shared/catchAsync';
import sendResponse from '../../../../shared/sendResponse';
import queryFilters from '../../../../shared/queryFilters';
import { BonusListService } from './bonusList.service';
import { IBonusList } from './bonusList.interface';

const createBonusList = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;

  payload.createdBy = req.user?._id;

  const result = await BonusListService.createBonusList(payload);

  sendResponse<IBonusList>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Bonus list create successfully!',
    data: result,
  });
});

const getAllBonusLists = catchAsync(async (req: Request, res: Response) => {
  const filters = queryFilters(
    req.query as Record<string, string | undefined>,
    req,
  );
  const result = await BonusListService.getAllBonusLists(
    filters.filters,
    filters.queries,
  );
  sendResponse<IBonusList[]>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Bonus list retrieved successfully!',
    meta: result.meta,
    data: result.data,
  });
});

const getSingleBonusList = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await BonusListService.getSingleBonusList(id);

  sendResponse<IBonusList>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Bonus list retrieved successfully!',
    data: result,
  });
});

const updateBonusList = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
  const { createdBy, ...updatedData } = req.body;
  updatedData.updatedBy = req.user?._id;
  const result = await BonusListService.updateBonusList(id, updatedData);

  sendResponse<IBonusList>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Bonus list updated successfully!',
    data: result,
  });
});

const deleteBonusList = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await BonusListService.deleteBonusList(id);
  sendResponse<IBonusList>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Bonus list deleted successfully!',
    data: result,
  });
});

export const BonusListController = {
  createBonusList,
  getAllBonusLists,
  getSingleBonusList,
  updateBonusList,
  deleteBonusList,
};
