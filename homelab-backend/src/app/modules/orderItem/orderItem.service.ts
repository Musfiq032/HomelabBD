import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { IGenericResponse } from '../../../interfaces/common';
import { IFilters, IQueries } from '../../../interfaces/queryFilters';
import searcher from '../../../shared/searcher';
import { IOrderItem } from './orderItem.interface';
import { OrderItem } from './orderItem.model';
import { orderItemSearchableFields } from './orderItem.constant';
import mongoose, { Aggregate } from 'mongoose';
import generatePipeline from '../../../shared/generatePipeline';

const getAllOrderItems = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IOrderItem[]>> => {
  const conditions = searcher(filters, orderItemSearchableFields);

  const { limit = 10, skip, fields, sort, nestedFilter = true } = queries;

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
        from: 'services',
        localField: 'service',
        foreignField: '_id',
        as: 'service',
        pipeline: [
          {
            $lookup: {
              from: 'servicedivisions',
              localField: 'serviceDivision',
              foreignField: '_id',
              as: 'serviceDivision',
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
            $lookup: {
              from: 'servicegroups',
              localField: 'serviceGroup',
              foreignField: '_id',
              as: 'serviceGroup',
              pipeline: [
                {
                  $project: {
                    name: 1,
                    multiple: 1,
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      $unwind: {
        path: '$order',
        preserveNullAndEmptyArrays: true,
      },
    },
    { $unwind: '$service' },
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

  const aggregationPipeline: Aggregate<IOrderItem[]> =
    OrderItem.aggregate(pipeline);

  // Create a new pipeline without modifying the original
  const newPipelineForTotalCount = pipeline.filter(stage => {
    // Check for presence of $skip or $limit
    return !('$skip' in stage) && !('$limit' in stage);
  });
  const countPipeline = [...newPipelineForTotalCount, { $count: 'total' }];

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    OrderItem.aggregate(countPipeline).exec(),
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

const getSingleOrderItem = async (id: string): Promise<IOrderItem | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await OrderItem.aggregate([
    {
      $match: { _id: new mongoose.Types.ObjectId(id) },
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
      $lookup: {
        from: 'services',
        localField: 'service',
        foreignField: '_id',
        as: 'service',
        pipeline: [
          {
            $lookup: {
              from: 'servicedivisions',
              localField: 'serviceDivision',
              foreignField: '_id',
              as: 'serviceDivision',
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
            $lookup: {
              from: 'servicegroups',
              localField: 'serviceGroup',
              foreignField: '_id',
              as: 'serviceGroup',
              pipeline: [
                {
                  $project: {
                    name: 1,
                  },
                },
              ],
            },
          },
        ],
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

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Order item  Not found');
  }

  return result[0];
};

const updateOrderItem = async (
  id: string,
  payload: Partial<IOrderItem>,
): Promise<IOrderItem | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await OrderItem.findById(id);

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Order item Not found');
  }

  const result = await OrderItem.findByIdAndUpdate(id, payload, {
    new: true,
  });

  return result;
};

const deleteOrderItem = async (id: string): Promise<IOrderItem | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Order item id is invalid');
  }
  const result = await OrderItem.findByIdAndDelete(id);

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Order item not found');
  }

  return result;
};

export const OrderItemService = {
  getAllOrderItems,
  getSingleOrderItem,
  updateOrderItem,
  deleteOrderItem,
};
