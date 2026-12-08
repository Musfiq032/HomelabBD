import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import queryFilters from '../../../shared/queryFilters';
import sendResponse from '../../../shared/sendResponse';
import { CouponService } from './coupon.service';
import { ICoupon } from './coupon.interface';
import { Coupon } from './coupon.model';
import { applyCoupon } from './coupon.lib';

const createCoupon = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;

  payload.createdBy = req.user?._id;

  const result = await CouponService.createCoupon(payload);

  sendResponse<ICoupon>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Coupon create successfully!',
    data: result,
  });
});

const getAvailableCoupons = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user?._id;

  const now = new Date();

  const coupons = await Coupon.find({
    isActive: true,
    $or: [{ targetUsers: [] }, { targetUsers: userId }],
    $and: [
      {
        $or: [{ validFrom: { $exists: false } }, { validFrom: { $lte: now } }],
      },
      { $or: [{ validTo: { $exists: false } }, { validTo: { $gte: now } }] },
    ],
  });

  const filtered = coupons.filter((coupon: any) => {
    const userUsed = coupon.usageLogs.filter(
      (log: any) => log.user.toString() === userId.toString(),
    ).length;

    const isUnderLimit = !coupon.userLimit || userUsed < coupon.userLimit;
    const isUnderGlobalLimit =
      !coupon.globalLimit || coupon.usageLogs.length < coupon.globalLimit;

    return isUnderLimit && isUnderGlobalLimit;
  });

  const result = filtered?.map((coupon: any) => {
    return {
      code: coupon?.code,
      type: coupon?.type,
      value: coupon?.value,
      minOrderAmount: coupon?.minOrderAmount,
    };
  });

  sendResponse<any>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Get available coupon successfully!',
    data: result,
  });
});

const getAllCoupons = catchAsync(async (req: Request, res: Response) => {
  const filters = queryFilters(
    req.query as Record<string, string | undefined>,
    req,
  );
  const result = await CouponService.getAllCoupons(
    filters.filters,
    filters.queries,
  );
  sendResponse<ICoupon[]>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Coupon retrieved successfully!',
    meta: result.meta,
    data: result.data,
  });
});

const getSingleCoupon = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await CouponService.getSingleCoupon(id);

  sendResponse<ICoupon>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Coupon retrieved successfully!',
    data: result,
  });
});

const updateCoupon = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
  const { createdBy, ...updatedData } = req.body;
  updatedData.updatedBy = req.user?._id;
  const result = await CouponService.updateCoupon(id, updatedData);

  sendResponse<ICoupon>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Coupon updated successfully!',
    data: result,
  });
});

const applyCoupons = catchAsync(async (req: Request, res: Response) => {
  const { code, subtotal } = req.body;
  const userId = req.user?._id;
  const result = await applyCoupon({ code, userId, subtotal });
  sendResponse<any>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Coupon applied successfully!',
    data: result,
  });
});

const deleteCoupon = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await CouponService.deleteCoupon(id);
  sendResponse<ICoupon>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Coupon deleted successfully!',
    data: result,
  });
});

export const CouponController = {
  createCoupon,
  getAvailableCoupons,
  getAllCoupons,
  getSingleCoupon,
  updateCoupon,
  deleteCoupon,
  applyCoupons,
};
