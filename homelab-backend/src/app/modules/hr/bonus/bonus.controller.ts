import { Request, Response } from 'express';
import httpStatus from 'http-status';
import { BonusService } from './bonus.service';
import { IBonus } from './bonus.interface';
import catchAsync from '../../../../shared/catchAsync';
import sendResponse from '../../../../shared/sendResponse';
import queryFilters from '../../../../shared/queryFilters';

const createBonus = catchAsync(async (req: Request, res: Response) => {
  const { bonusId, ...payload } = req.body;
  payload.createdBy = req.user?._id;
  const result = await BonusService.createBonus(payload);

  sendResponse<IBonus>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Bonus paid successfully!',
    data: result,
  });
});

const getAllBonuses = catchAsync(async (req: Request, res: Response) => {
  const filters = queryFilters(
    req.query as Record<string, string | undefined>,
    req,
  );
  const result = await BonusService.getAllBonuses(
    filters.filters,
    filters.queries,
  );
  sendResponse<IBonus[]>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Bonus retrieved successfully!',
    meta: result.meta,
    data: result.data,
  });
});

const getSingleBonus = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await BonusService.getSingleBonus(id);

  sendResponse<IBonus>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Bonus retrieved successfully!',
    data: result,
  });
});

const deleteBonus = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await BonusService.deleteBonus(id);
  sendResponse<IBonus>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Bonus deleted successfully!',
    data: result,
  });
});

const getBonusReport = catchAsync(async (req: Request, res: Response) => {
  const filters = queryFilters(
    req.query as Record<string, string | undefined>,
    req,
  );
  const result = await BonusService.getBonusReport(
    filters.filters,
    filters.queries,
  );

  sendResponse<any>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Bonus report retrieved successfully!',
    meta: result.meta,
    data: result.data,
  });
});

export const BonusController = {
  createBonus,
  getAllBonuses,
  getSingleBonus,
  deleteBonus,
  getBonusReport,
};
