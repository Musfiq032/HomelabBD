import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { IGenericResponse } from '../../../interfaces/common';
import { IFilters, IQueries } from '../../../interfaces/queryFilters';
import searcher from '../../../shared/searcher';
import { ICommissionReceived } from './commissionReceived.interface';
import { CommissionReceived } from './commissionReceived.model';
import { Aggregate, Types } from 'mongoose';
import generatePipeline from '../../../shared/generatePipeline';
import { commissionReceivedSearchableFields } from './commissionReceived.constant';
import { Hospital } from '../hospital/hospital.model';
import { Order } from '../order/order.model';

const getTotalCommissionReceived = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<ICommissionReceived[]>> => {
  const conditions = searcher(filters, commissionReceivedSearchableFields);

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

  const aggregationPipeline: Aggregate<ICommissionReceived[]> =
    CommissionReceived.aggregate(pipeline);

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    CommissionReceived.aggregate([{ $match: conditions }, { $count: 'total' }]),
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

const createCommissionReceived = async (
  payload: ICommissionReceived,
): Promise<ICommissionReceived> => {
  const [hospital, order] = await Promise.all([
    Hospital.findById(payload.hospital),
    Order.findOne({ ORDERID: payload.ORDERID }),
  ]);

  if (!hospital) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Hospital not found');
  }

  if (!order) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Order not found');
  }

  if (order?.commissionStatus === 'paid') {
    throw new ApiError(httpStatus.IM_USED, 'Commission already paid!');
  }

  const result = CommissionReceived.create(payload);

  order.commissionStatus = 'paid';
  await order.save();

  return result;
};

const getAllCommissionsReceived = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<ICommissionReceived[]>> => {
  const conditions = searcher(filters, commissionReceivedSearchableFields);

  const { limit = 10, skip, fields, sort, nestedFilter = true } = queries;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const initialPipeline: any[] = [
    {
      $lookup: {
        from: 'orderitems',
        localField: 'ORDERID',
        foreignField: 'ORDERID',
        as: 'orderItems',
        pipeline: [
          {
            $lookup: {
              from: 'services',
              localField: 'service',
              foreignField: '_id',
              as: 'service',
            },
          },
          {
            $project: {
              service: { $arrayElemAt: ['$service.name', 0] }, // Extracts only the first service name
              price: 1,
            },
          },
        ],
      },
    },
    {
      $lookup: {
        from: 'hospitals',
        localField: 'hospital',
        foreignField: '_id',
        as: 'hospital',
        pipeline: [
          {
            $project: {
              name: 1,
            },
          },
        ],
      },
    },
    {
      $unwind: {
        path: '$hospital',
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: 'orders',
        localField: 'ORDERID',
        foreignField: 'ORDERID',
        as: 'order',
      },
    },
    {
      $unwind: {
        path: '$order',
        preserveNullAndEmptyArrays: true,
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
            },
          },
        ],
      },
    },
    {
      $unwind: {
        path: '$createdBy',
        preserveNullAndEmptyArrays: true,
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
    nestedFilter,
  );

  const aggregationPipeline: Aggregate<ICommissionReceived[]> =
    CommissionReceived.aggregate(pipeline);

  // Create a new pipeline without modifying the original
  const newPipelineForTotalCount = pipeline.filter(stage => {
    // Check for presence of $skip or $limit
    return !('$skip' in stage) && !('$limit' in stage);
  });
  const countPipeline = [...newPipelineForTotalCount, { $count: 'total' }];

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    CommissionReceived.aggregate(countPipeline).exec(),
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

const getSingleCommissionReceived = async (
  id: string,
): Promise<ICommissionReceived | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await CommissionReceived.aggregate([
    { $match: { _id: new Types.ObjectId(id) } },

    {
      $lookup: {
        from: 'orderitems',
        localField: 'ORDERID',
        foreignField: 'ORDERID',
        as: 'orderItems',
        pipeline: [
          {
            $lookup: {
              from: 'services',
              localField: 'service',
              foreignField: '_id',
              as: 'service',
            },
          },
          {
            $project: {
              service: { $arrayElemAt: ['$service.name', 0] }, // Extracts only the first service name
              price: 1,
            },
          },
        ],
      },
    },
    {
      $lookup: {
        from: 'hospitals',
        localField: 'hospital',
        foreignField: '_id',
        as: 'hospital',
        pipeline: [
          {
            $project: {
              name: 1,
            },
          },
        ],
      },
    },
    {
      $unwind: {
        path: '$hospital',
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: 'orders',
        localField: 'ORDERID',
        foreignField: 'ORDERID',
        as: 'order',
      },
    },
    {
      $unwind: {
        path: '$order',
        preserveNullAndEmptyArrays: true,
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
              role: 1,
            },
          },
        ],
      },
    },
    {
      $lookup: {
        from: 'users',
        localField: 'updatedBy',
        foreignField: '_id',
        as: 'updatedBy',
        pipeline: [
          {
            $project: {
              name: 1,
              email: 1,
              role: 1,
            },
          },
        ],
      },
    },
    {
      $limit: 1, // Limit to only retrieve one document
    },
  ]).exec();

  if (!result.length) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Order Not found');
  }

  return result[0];
};

const updateCommissionReceived = async (
  id: string,
  payload: Partial<ICommissionReceived>,
): Promise<ICommissionReceived | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await CommissionReceived.findById(id);

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'No data found!');
  }

  const result = await CommissionReceived.findOneAndUpdate(
    { _id: id },
    payload,
    {
      new: true,
    },
  );

  return result;
};

const deleteCommissionReceived = async (
  id: string,
): Promise<ICommissionReceived | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Id is invalid');
  }

  const result = await CommissionReceived.findOneAndDelete({ _id: id });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'No data found');
  }

  // update the commission status
  await Order.findOneAndUpdate(
    { ORDERID: result?.ORDERID },
    { commissionStatus: 'unpaid' },
  );

  return result;
};

export const CommissionReceivedService = {
  getTotalCommissionReceived,
  createCommissionReceived,
  getAllCommissionsReceived,
  getSingleCommissionReceived,
  updateCommissionReceived,
  deleteCommissionReceived,
};
