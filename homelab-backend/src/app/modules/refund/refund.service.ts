import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { IGenericResponse } from '../../../interfaces/common';
import { IFilters, IQueries } from '../../../interfaces/queryFilters';
import searcher from '../../../shared/searcher';
import { IRefund } from './refund.interface';
import { Refund } from './refund.model';
import { refundSearchableFields } from './refund.constant';
import generatePipeline from '../../../shared/generatePipeline';
import { Aggregate } from 'mongoose';

const getTotalRefunds = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IRefund[]>> => {
  const conditions = searcher(filters, refundSearchableFields);

  const { limit = 0, skip, fields, sort } = queries;

  const pipeline = generatePipeline(
    [],
    conditions,
    skip,
    fields,
    sort,
    limit,
    false,
    {
      $group: {
        _id: null, // No grouping key — single combined result
        totalAmount: { $sum: '$amount' },
      },
    },
    {
      $project: {
        _id: 0,
        totalAmount: 1,
      },
    },
  );

  const aggregationPipeline: Aggregate<IRefund[]> = Refund.aggregate(pipeline);

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    Refund.aggregate([{ $match: conditions }, { $count: 'total' }]),
  ]);

  const page = Math.ceil(total[0]?.total / limit);

  return {
    meta: {
      page,
      limit,
      total: total[0]?.total,
    },
    data: result,
  };
};

const getAllRefunds = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IRefund[]>> => {
  const conditions = searcher(filters, refundSearchableFields);

  const { limit = 0, skip, fields, sort } = queries;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const initialPipeline: any[] = [
    {
      $lookup: {
        from: 'orders',
        localField: 'ORDERID',
        foreignField: 'ORDERID',
        as: 'order',
      },
    },
    {
      $lookup: {
        from: 'users',
        localField: 'createdBy',
        foreignField: '_id',
        as: 'createdBy',
        pipeline: [
          {
            $project: {
              name: 1,
              email: 1,
            },
          },
        ],
      },
    },
  ];

  const pipeline = generatePipeline(
    initialPipeline,
    conditions,
    skip,
    fields,
    sort,
    limit,
  );

  const aggregationPipeline: Aggregate<IRefund[]> = Refund.aggregate(pipeline);

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    Refund.aggregate([{ $match: conditions }, { $count: 'total' }]),
  ]);

  const page = Math.ceil(total[0]?.total / limit);

  return {
    meta: {
      page,
      limit,
      total: total[0]?.total,
    },
    data: result,
  };
};

const getSingleRefund = async (id: string): Promise<IRefund | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await Refund.findOne({ ORDERID: id })
    .populate('createdBy')
    .populate('updatedBy')
    .lean();

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Refund Not found');
  }

  return result;
};

const updateRefund = async (
  id: string,
  payload: Partial<IRefund>,
): Promise<IRefund | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await Refund.findOne({ ORDERID: id });

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Refund Not found');
  }

  const result = await Refund.findOneAndUpdate({ ORDERID: id }, payload, {
    new: true,
  });

  return result;
};

const deleteRefund = async (id: string): Promise<IRefund | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Refund id is invalid');
  }
  const result = await Refund.findOneAndDelete({ ORDERID: id });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Refund not found');
  }

  return result;
};

export const RefundService = {
  getTotalRefunds,
  getAllRefunds,
  getSingleRefund,
  updateRefund,
  deleteRefund,
};
