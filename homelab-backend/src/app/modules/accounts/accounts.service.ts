import { IGenericResponse } from '../../../interfaces/common';
import { IFilters, IQueries } from '../../../interfaces/queryFilters';
import searcher from '../../../shared/searcher';
import { orderItemSearchableFields } from './accounts.constant';
import { Aggregate } from 'mongoose';
import generatePipeline from '../../../shared/generatePipeline';
import { IOrderItem } from '../orderItem/orderItem.interface';
import { OrderItem } from '../orderItem/orderItem.model';
import { IOrder } from '../order/order.interface';
import { orderSearchableFields } from '../order/order.constant';
import { Order } from '../order/order.model';

const getOrderItemsServiceWiseSummary = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IOrderItem[]>> => {
  const conditions = searcher(filters, orderItemSearchableFields);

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
      $unwind: {
        path: '$order',
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $unwind: {
        path: '$service',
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
    false,
    {
      $group: {
        _id: {
          serviceName: '$service.name',
          serviceDivision: '$service.serviceDivision.name',
          serviceGroup: '$service.serviceGroup.name',
        },
        count: { $sum: 1 },
        price: { $sum: '$price' },
        pending: {
          $sum: {
            $cond: {
              if: { $eq: ['$status', 'pending'] },
              then: 1,
              else: 0,
            },
          },
        },
        confirmed: {
          $sum: {
            $cond: {
              if: { $eq: ['$status', 'confirmed'] },
              then: 1,
              else: 0,
            },
          },
        },
        assignedProvider: {
          $sum: {
            $cond: {
              if: { $eq: ['$status', 'assigned-provider'] },
              then: 1,
              else: 0,
            },
          },
        },
        sampleCollected: {
          $sum: {
            $cond: {
              if: { $eq: ['$status', 'sample-collected'] },
              then: 1,
              else: 0,
            },
          },
        },
        processing: {
          $sum: {
            $cond: {
              if: { $eq: ['$status', 'processing'] },
              then: 1,
              else: 0,
            },
          },
        },
        reported: {
          $sum: {
            $cond: {
              if: { $eq: ['$reportStatus', 'ready'] },
              then: 1,
              else: 0,
            },
          },
        },
        canceled: {
          $sum: {
            $cond: {
              if: { $eq: ['$status', 'canceled'] },
              then: 1,
              else: 0,
            },
          },
        },
      },
    },
  );

  const aggregationPipeline: Aggregate<IOrderItem[]> =
    OrderItem.aggregate(pipeline);

  // Stage to count total documents without pagination
  const totalCountStage = { $count: 'total' };

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    OrderItem.aggregate([{ $match: conditions }, totalCountStage]),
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

const getOrderItemsServiceDivisionWiseSummary = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IOrderItem[]>> => {
  const conditions = searcher(filters, orderItemSearchableFields);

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
    { $unwind: '$order' },
    { $unwind: '$service' },
  ];

  const pipeline = generatePipeline(
    initialPipeline,
    conditions,
    skip,
    fields,
    sort,
    limit,
    false,
    {
      $group: {
        _id: '$service.serviceDivision', // Group by service division
        count: { $sum: 1 },
        price: { $sum: '$price' },
        pending: {
          $sum: {
            $cond: {
              if: { $eq: ['$status', 'pending'] },
              then: 1,
              else: 0,
            },
          },
        },
        confirmed: {
          $sum: {
            $cond: {
              if: { $eq: ['$status', 'confirmed'] },
              then: 1,
              else: 0,
            },
          },
        },
        assignedProvider: {
          $sum: {
            $cond: {
              if: { $eq: ['$status', 'assigned-provider'] },
              then: 1,
              else: 0,
            },
          },
        },
        sampleCollected: {
          $sum: {
            $cond: {
              if: { $eq: ['$status', 'sample-collected'] },
              then: 1,
              else: 0,
            },
          },
        },
        processing: {
          $sum: {
            $cond: {
              if: { $eq: ['$status', 'processing'] },
              then: 1,
              else: 0,
            },
          },
        },
     reported: {
          $sum: {
            $cond: {
              if: { $eq: ['$reportStatus', 'ready'] },
              then: 1,
              else: 0,
            },
          },
        },
        canceled: {
          $sum: {
            $cond: {
              if: { $eq: ['$status', 'canceled'] },
              then: 1,
              else: 0,
            },
          },
        },
      },
    },
  );

  const aggregationPipeline: Aggregate<IOrderItem[]> =
    OrderItem.aggregate(pipeline);

  // Stage to count total documents without pagination
  const totalCountStage = { $count: 'total' };

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    OrderItem.aggregate([{ $match: conditions }, totalCountStage]),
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

const getOrderItemsServiceGroupWiseSummary = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IOrderItem[]>> => {
  const conditions = searcher(filters, orderItemSearchableFields);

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
    { $unwind: '$order' },
    { $unwind: '$service' },
  ];

  const pipeline = generatePipeline(
    initialPipeline,
    conditions,
    skip,
    fields,
    sort,
    limit,
    false,
    {
      $group: {
        _id: '$service.serviceGroup', // Group by service group
        count: { $sum: 1 },
        price: { $sum: '$price' },
        pending: {
          $sum: {
            $cond: {
              if: { $eq: ['$status', 'pending'] },
              then: 1,
              else: 0,
            },
          },
        },
        confirmed: {
          $sum: {
            $cond: {
              if: { $eq: ['$status', 'confirmed'] },
              then: 1,
              else: 0,
            },
          },
        },
        assignedProvider: {
          $sum: {
            $cond: {
              if: { $eq: ['$status', 'assigned-provider'] },
              then: 1,
              else: 0,
            },
          },
        },
        sampleCollected: {
          $sum: {
            $cond: {
              if: { $eq: ['$status', 'sample-collected'] },
              then: 1,
              else: 0,
            },
          },
        },
        processing: {
          $sum: {
            $cond: {
              if: { $eq: ['$status', 'processing'] },
              then: 1,
              else: 0,
            },
          },
        },
     reported: {
          $sum: {
            $cond: {
              if: { $eq: ['$reportStatus', 'ready'] },
              then: 1,
              else: 0,
            },
          },
        },
        canceled: {
          $sum: {
            $cond: {
              if: { $eq: ['$status', 'canceled'] },
              then: 1,
              else: 0,
            },
          },
        },
      },
    },
  );

  const aggregationPipeline: Aggregate<IOrderItem[]> =
    OrderItem.aggregate(pipeline);

  // Stage to count total documents without pagination
  const totalCountStage = { $count: 'total' };

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    OrderItem.aggregate([{ $match: conditions }, totalCountStage]),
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

const getOrderItemsServiceWiseOrder = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IOrderItem[]>> => {
  const conditions = searcher(filters, orderItemSearchableFields);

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
      $group: {
        _id: {
          serviceName: '$service.name',
          serviceDivision: '$service.serviceDivision.name',
          serviceGroup: '$service.serviceGroup.name',
        }, // Group by service name and service division name
        orderIds: { $addToSet: '$ORDERID' }, // Collect unique ORDERID values for each service
      },
    },
    {
      $lookup: {
        from: 'orders', // The name of the other collection (orders collection)
        localField: 'orderIds',
        foreignField: 'ORDERID',
        as: 'ordersDetails',
      },
    },
    {
      $unwind: '$ordersDetails', // Unwind the array created by $lookup to apply another $lookup
    },
    // 👉 Lookup hospital name only
    {
      $lookup: {
        from: 'hospitals',
        localField: 'ordersDetails.hospital',
        foreignField: '_id',
        as: 'ordersDetails.hospitalInfo',
        pipeline: [{ $project: { name: 1, _id: 0 } }],
      },
    },
    {
      $set: {
        'ordersDetails.hospital': {
          $arrayElemAt: ['$ordersDetails.hospitalInfo.name', 0],
        },
      },
    },
    {
      $unset: 'ordersDetails.hospitalInfo',
    },
    {
      $group: {
        _id: '$_id',
        orders: { $push: '$ordersDetails' },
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
    true,
    // service name wise ORDERID
  );

  const aggregationPipeline: Aggregate<IOrderItem[]> =
    OrderItem.aggregate(pipeline);

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    OrderItem.aggregate([{ $match: conditions }, { $count: 'total' }]),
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

const getOrderWiseServices = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IOrder[]>> => {
  const conditions = searcher(filters, orderSearchableFields);

  const { limit = 0, skip, fields, sort } = queries;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const initialPipeline: any[] = [
    {
      $lookup: {
        from: 'orderitems',
        localField: 'orderItems',
        foreignField: 'ORDERID',
        as: 'orderItems',
        pipeline: [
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
              _id: 1,
              name: 1,
            },
          },
        ],
      },
    },
    // { $unwind: '$patient' },
    // { $unwind: '$orderItems' },
  ];

  const pipeline = generatePipeline(
    initialPipeline,
    conditions,
    skip,
    fields,
    sort,
    limit,
  );

  const aggregationPipeline: Aggregate<IOrder[]> = Order.aggregate(pipeline);

  // Stage to count total documents without pagination
  const totalCountStage = { $count: 'total' };

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    Order.aggregate([{ $match: conditions }, totalCountStage]),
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

export const AccountsService = {
  getOrderItemsServiceWiseSummary,
  getOrderItemsServiceDivisionWiseSummary,
  getOrderItemsServiceGroupWiseSummary,
  getOrderItemsServiceWiseOrder,
  getOrderWiseServices,
};
