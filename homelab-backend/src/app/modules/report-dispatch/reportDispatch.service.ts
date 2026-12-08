import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { IGenericResponse } from '../../../interfaces/common';
import { IFilters, IQueries } from '../../../interfaces/queryFilters';
import searcher from '../../../shared/searcher';
import { IReportDispatch } from './reportDispatch.interface';
import { ReportDispatch } from './reportDispatch.model';
import { Aggregate, Types } from 'mongoose';
import generatePipeline from '../../../shared/generatePipeline';
import { reportDispatchSearchableFields } from './reportDispatch.constant';
import { Order } from '../order/order.model';

const createReportDispatch = async (
  payload: IReportDispatch,
): Promise<IReportDispatch> => {
  const order = await Order.findOne({ ORDERID: payload.ORDERID });

  if (!order) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Order not found');
  }

  if (order?.reportDispatStatus === 'dispatched') {
    throw new ApiError(httpStatus.IM_USED, 'Report already dispatched!');
  }

  const result = ReportDispatch.create(payload);

  order.reportDispatStatus = 'dispatched';
  order.status = 'complete';
  await order.save();

  return result;
};

const getAllReportsDispatch = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IReportDispatch[]>> => {
  const conditions = searcher(filters, reportDispatchSearchableFields);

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
              role: 1,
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

  const aggregationPipeline: Aggregate<IReportDispatch[]> =
    ReportDispatch.aggregate(pipeline);

  // Create a new pipeline without modifying the original
  const newPipelineForTotalCount = pipeline.filter(stage => {
    // Check for presence of $skip or $limit
    return !('$skip' in stage) && !('$limit' in stage);
  });
  const countPipeline = [...newPipelineForTotalCount, { $count: 'total' }];

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    ReportDispatch.aggregate(countPipeline).exec(),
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

const getSingleReportDispatch = async (
  id: string,
): Promise<IReportDispatch | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await ReportDispatch.aggregate([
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

const updateReportDispatch = async (
  id: string,
  payload: Partial<IReportDispatch>,
): Promise<IReportDispatch | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await ReportDispatch.findById(id);

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'No data found!');
  }

  const result = await ReportDispatch.findOneAndUpdate({ _id: id }, payload, {
    new: true,
  });

  return result;
};

const deleteReportDispatch = async (
  id: string,
): Promise<IReportDispatch | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Id is invalid');
  }

  const result = await ReportDispatch.findOneAndDelete({ _id: id });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'No data found');
  }

  // update the bill status
  await Order.findOneAndUpdate(
    { ORDERID: result?.ORDERID },
    { reportDispatStatus: 'pending' },
  );

  return result;
};

export const ReportDispatchService = {
  createReportDispatch,
  getAllReportsDispatch,
  getSingleReportDispatch,
  updateReportDispatch,
  deleteReportDispatch,
};
