import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { IGenericResponse } from '../../../interfaces/common';
import { IFilters, IQueries } from '../../../interfaces/queryFilters';
import searcher from '../../../shared/searcher';
import { ICoupon } from './coupon.interface';
import { Coupon } from './coupon.model';
import { couponSearchableFields } from './coupon.constant';

const createCoupon = async (payload: ICoupon): Promise<ICoupon> => {
  const result = await Coupon.create(payload);
  return result;
};

const getAllCoupons = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<ICoupon[]>> => {
  const conditions = searcher(filters, couponSearchableFields);

  const { limit = 0, skip, fields, sort } = queries;

  const resultQuery = Coupon.find(conditions)
    .skip(skip as number)
    .select(fields as string)
    .select('-createdBy -createdAt -updatedBy -updatedAt')
    .sort(sort)
    .limit(limit as number)
    .lean();

  const [result, total] = await Promise.all([
    resultQuery.exec(),
    Coupon.countDocuments(conditions),
  ]);

  const page = Math.ceil(total / limit);

  return {
    meta: {
      page,
      limit,
      total,
    },
    data: result,
  };
};

const getSingleCoupon = async (id: string): Promise<ICoupon | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await Coupon.findById(id)
    .populate('createdBy', 'name phone')
    .populate('updatedBy', 'name phone')
    .lean();

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Coupon Not found');
  }

  return result;
};

const updateCoupon = async (
  id: string,
  payload: Partial<ICoupon>,
): Promise<ICoupon | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await Coupon.findById(id);

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Coupon Not found');
  }

  const result = await Coupon.findOneAndUpdate({ _id: id }, payload, {
    new: true,
  });

  return result;
};

const deleteCoupon = async (id: string): Promise<ICoupon | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Coupon id is invalid');
  }

  const result = await Coupon.findOneAndDelete({ _id: id });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Coupon not found');
  }
  return result;
};

export const CouponService = {
  createCoupon,
  getAllCoupons,
  getSingleCoupon,
  updateCoupon,
  deleteCoupon,
};
