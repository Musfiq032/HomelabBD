import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { IGenericResponse } from '../../../interfaces/common';
import { IFilters, IQueries } from '../../../interfaces/queryFilters';
import searcher from '../../../shared/searcher';
import { IAssignedProvider } from './assignedProvider.interface';
import { AssignedProvider } from './assignedProvider.model';
import { assignedProviderSearchableFields } from './assignedProvider.constant';
import { Order } from '../order/order.model';
import { User } from '../user/user.model';
import { OrderItem } from '../orderItem/orderItem.model';
import mongoose, { Aggregate, Types } from 'mongoose';
import generatePipeline from '../../../shared/generatePipeline';
import sendSMS from '../../../helpers/sendSMS';
import { format } from 'date-fns';
import { errorlogger } from '../../../shared/logger';

const getTotalProviderBills = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IAssignedProvider[]>> => {
  const conditions = searcher(filters, assignedProviderSearchableFields);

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

  const aggregationPipeline: Aggregate<IAssignedProvider[]> =
    AssignedProvider.aggregate(pipeline);

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    AssignedProvider.aggregate([{ $match: conditions }, { $count: 'total' }]),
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

const createAssignedProvider = async (
  payload: IAssignedProvider,
): Promise<IAssignedProvider> => {
  // Fetch order and provider in parallel
  const [orderData, providerExists] = await Promise.all([
    Order.findOne(
      { ORDERID: payload.ORDERID },
      'ORDERID status patient.contactNo',
    ),
    User.exists({ _id: payload.provider }), // Only check existence
  ]);

  if (!orderData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Order not found');
  }

  if (!providerExists) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Provider not found');
  }

  // Create the assigned provider
  const result = await AssignedProvider.create(payload);

  // Update only if necessary
  if (orderData.status !== 'assigned-provider') {
    orderData.status = 'assigned-provider';
    await orderData.save();
  }

  // Bulk update order items
  await OrderItem.updateMany(
    { ORDERID: payload.ORDERID, status: { $ne: 'assigned-provider' } },
    { status: 'assigned-provider' },
  );

  return result;
};

const getAllAssignedProviders = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IAssignedProvider[]>> => {
  const conditions = searcher(filters, assignedProviderSearchableFields);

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
        from: 'users',
        localField: 'provider',
        foreignField: '_id',
        as: 'provider',
        pipeline: [
          {
            $project: {
              name: 1,
              phone: 1,
            },
          },
        ],
      },
    },
    {
      $unwind: {
        path: '$provider',
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: 'users',
        localField: 'canceledBy',
        foreignField: '_id',
        as: 'canceledBy',
        pipeline: [
          {
            $project: {
              name: 1,
              phone: 1,
            },
          },
        ],
      },
    },
    {
      $unwind: {
        path: '$canceledBy',
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: 'orders',
        localField: 'ORDERID',
        foreignField: 'ORDERID',
        as: 'order',
        pipeline: [
          {
            $lookup: {
              from: 'hospitals',
              localField: 'hospital',
              foreignField: '_id',
              as: 'hospital',
            },
          },
          {
            $unwind: {
              path: '$hospital',
              preserveNullAndEmptyArrays: true,
            },
          },
          {
            $project: {
              patient: 1,
              hospital: {
                name: 1,
                address: 1,
              },
              subtotal: 1,
              discountAmount: 1,
              discountPercent: 1,
              collectionCharge: 1,
              materialCost: 1,
              total: 1,
              receivedAmount: 1,
              refundAmount: 1,
              due: 1,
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
      $lookup: {
        from: 'users',
        localField: 'paidBy',
        foreignField: '_id',
        as: 'paidBy',
        pipeline: [
          {
            $project: {
              name: 1,
              phone: 1,
            },
          },
        ],
      },
    },
    {
      $unwind: {
        path: '$paidBy',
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
              phone: 1,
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

  const aggregationPipeline: Aggregate<IAssignedProvider[]> =
    AssignedProvider.aggregate(pipeline);

  // Create a new pipeline without modifying the original
  const newPipelineForTotalCount = pipeline.filter(stage => {
    // Check for presence of $skip or $limit
    return !('$skip' in stage) && !('$limit' in stage);
  });
  const countPipeline = [...newPipelineForTotalCount, { $count: 'total' }];

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    AssignedProvider.aggregate(countPipeline).exec(),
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

const getMyAssignedProviders = async (
  userId: string,
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IAssignedProvider[]>> => {
  const conditions = searcher(filters, assignedProviderSearchableFields);

  const { limit = 10, skip, fields, sort, nestedFilter = true } = queries;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const initialPipeline: any[] = [
    {
      $match: { provider: new mongoose.Types.ObjectId(userId) },
    },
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
        from: 'users',
        localField: 'provider',
        foreignField: '_id',
        as: 'provider',
        pipeline: [
          {
            $project: {
              name: 1,
              phone: 1,
            },
          },
        ],
      },
    },
    {
      $unwind: {
        path: '$provider',
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: 'users',
        localField: 'canceledBy',
        foreignField: '_id',
        as: 'canceledBy',
        pipeline: [
          {
            $project: {
              name: 1,
              phone: 1,
            },
          },
        ],
      },
    },
    {
      $unwind: {
        path: '$canceledBy',
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: 'orders',
        localField: 'ORDERID',
        foreignField: 'ORDERID',
        as: 'order',
        pipeline: [
          {
            $lookup: {
              from: 'hospitals',
              localField: 'hospital',
              foreignField: '_id',
              as: 'hospital',
            },
          },
          {
            $unwind: {
              path: '$hospital',
              preserveNullAndEmptyArrays: true,
            },
          },
          {
            $project: {
              patient: 1,
              hospital: {
                name: 1,
                address: 1,
              },
              subtotal: 1,
              discountAmount: 1,
              discountPercent: 1,
              collectionCharge: 1,
              materialCost: 1,
              total: 1,
              receivedAmount: 1,
              refundAmount: 1,
              due: 1,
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

  const aggregationPipeline: Aggregate<IAssignedProvider[]> =
    AssignedProvider.aggregate(pipeline);

  // Create a new pipeline without modifying the original
  const newPipelineForTotalCount = pipeline.filter(stage => {
    // Check for presence of $skip or $limit
    return !('$skip' in stage) && !('$limit' in stage);
  });
  const countPipeline = [...newPipelineForTotalCount, { $count: 'total' }];

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    AssignedProvider.aggregate(countPipeline).exec(),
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

const getSingleAssignedProvider = async (
  id: string,
): Promise<IAssignedProvider | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await AssignedProvider.aggregate([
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
        from: 'users',
        localField: 'provider',
        foreignField: '_id',
        as: 'provider',
        pipeline: [
          {
            $project: {
              name: 1,
              phone: 1,
            },
          },
        ],
      },
    },
    {
      $unwind: {
        path: '$provider',
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: 'users',
        localField: 'canceledBy',
        foreignField: '_id',
        as: 'canceledBy',
        pipeline: [
          {
            $project: {
              name: 1,
              phone: 1,
            },
          },
        ],
      },
    },
    {
      $unwind: {
        path: '$canceledBy',
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: 'orders',
        localField: 'ORDERID',
        foreignField: 'ORDERID',
        as: 'order',
        pipeline: [
          {
            $lookup: {
              from: 'hospitals',
              localField: 'hospital',
              foreignField: '_id',
              as: 'hospital',
            },
          },
          {
            $unwind: {
              path: '$hospital',
              preserveNullAndEmptyArrays: true,
            },
          },
          {
            $project: {
              patient: 1,
              hospital: {
                name: 1,
                address: 1,
              },
              subtotal: 1,
              discountAmount: 1,
              discountPercent: 1,
              collectionCharge: 1,
              materialCost: 1,
              total: 1,
              receivedAmount: 1,
              refundAmount: 1,
              due: 1,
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
      $limit: 1, // Limit to only retrieve one document
    },
  ]).exec();

  if (!result.length) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Order Not found');
  }

  return result[0];
};

const updateAssignedProvider = async (
  id: string,
  payload: Partial<IAssignedProvider>,
): Promise<IAssignedProvider | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await AssignedProvider.findById(id);

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Assigned provider Not found');
  }

  const result = await AssignedProvider.findOneAndUpdate({ _id: id }, payload, {
    new: true,
  });

  return result;
};

const confirmStatusAssignedProvider = async (
  id: string,
  userId: string,
): Promise<IAssignedProvider | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await AssignedProvider.findById(id);

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Assigned provider Not found');
  }

  if (targetedData.provider.toString() !== userId) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      'You are not authorized to confirm this assigned provider',
    );
  }

  if (targetedData.status !== 'pending') {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Assigned provider status is not pending',
    );
  }

  targetedData.status = 'confirmed';
  await targetedData.save();

  return targetedData;
};

const completeAssignedProvider = async (
  id: string,
  payload: Partial<IAssignedProvider>,
): Promise<IAssignedProvider | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await AssignedProvider.findByIdAndUpdate(
    { _id: id },
    payload,
    { new: true },
  );

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Assigned provider not found');
  }

  await Promise.all([
    Order.findOneAndUpdate(
      { ORDERID: result.ORDERID },
      { status: 'sample-collected' },
      { new: true },
    ),
    OrderItem.updateMany(
      { ORDERID: result.ORDERID },
      { status: 'sample-collected' },
    ),
  ]);

  return result;
};

const cancelAssignedProvider = async (
  id: string,
  payload: Partial<IAssignedProvider>,
): Promise<IAssignedProvider | null> => {
  const result = await AssignedProvider.findByIdAndUpdate(
    { _id: id },
    payload,
    { new: true },
  );

  return result;
};

const deleteAssignedProvider = async (
  id: string,
): Promise<IAssignedProvider | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Assigned provider id is invalid');
  }

  const result = await AssignedProvider.findOneAndDelete({ _id: id });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Assigned provider not found');
  }
  return result;
};

const payProviderBill = async (
  id: string,
  payload: Partial<IAssignedProvider>,
): Promise<IAssignedProvider | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await AssignedProvider.findByIdAndUpdate(
    { _id: id },
    payload,
    { new: true },
  );

  return result;
};

const deletePaidProviderBill = async (
  id: string,
  payload: any,
): Promise<IAssignedProvider | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await AssignedProvider.findByIdAndUpdate(
    { _id: id },
    payload,
    { new: true },
  );

  return result;
};

const getAvailableAssignedProvider = async (
  date: string,
): Promise<any | null> => {
  const startDate = new Date(date);
  startDate.setHours(6); //Bangladeshi  time GMT +6
  startDate.setMinutes(0);
  startDate.setSeconds(0);

  const endDate = new Date(date);
  endDate.setHours(29);
  endDate.setMinutes(59);
  endDate.setSeconds(59);

  const timeSlots = [
    '8am-10am',
    '10am-12pm',
    '12pm-2pm',
    '2pm-4pm',
    '4pm-6pm',
    '6pm-8pm',
  ];

  const statuses = ['pending', 'confirmed', 'completed', 'canceled'];

  // 1. Get all active providers
  const providers = await User.find({ role: 'provider', status: 'active' })
    .select('_id name phone area')
    .lean();

  // 2. Aggregate assigned providers by provider, timeSlot, and status
  const assignedProviders = await AssignedProvider.aggregate([
    {
      $match: {
        scheduledDate: { $gte: startDate, $lte: endDate },
      },
    },
    {
      $group: {
        _id: {
          provider: '$provider',
          timeSlot: '$timeSlot',
          status: '$status',
        },
        count: { $sum: 1 },
      },
    },
  ]);

  // 3. Create a lookup map: providerId-timeSlot => status counts
  const countsMap = new Map();

  for (const entry of assignedProviders) {
    const { provider, timeSlot, status } = entry._id;
    const key = `${provider}-${timeSlot}`;
    const prev = countsMap.get(key) || {
      totalAssigned: 0,
      pending: 0,
      confirmed: 0,
      completed: 0,
      canceled: 0,
    };

    prev.totalAssigned += entry.count;
    if (statuses.includes(status)) {
      prev[status] += entry.count;
    }

    countsMap.set(key, prev);
  }

  // 4. Final structured result
  const result = timeSlots.map(slot => {
    const providersStats = providers.map(provider => {
      const key = `${provider._id}-${slot}`;
      const stats = countsMap.get(key) || {
        totalAssigned: 0,
        pending: 0,
        confirmed: 0,
        completed: 0,
        canceled: 0,
      };

      return {
        user: {
          _id: provider._id,
          name: provider.name,
          phone: provider.phone,
          area: provider?.area || [],
        },
        ...stats,
      };
    });

    // ✅ Sort by totalAssigned ascending (least count first)
    providersStats.sort((a, b) => a.totalAssigned - b.totalAssigned);

    return {
      timeSlot: slot,
      providers: providersStats,
    };
  });

  return result;
};

export const AssignedProviderService = {
  getTotalProviderBills,
  createAssignedProvider,
  getAllAssignedProviders,
  getMyAssignedProviders,
  confirmStatusAssignedProvider,
  getSingleAssignedProvider,
  updateAssignedProvider,
  completeAssignedProvider,
  cancelAssignedProvider,
  deleteAssignedProvider,
  payProviderBill,
  deletePaidProviderBill,
  getAvailableAssignedProvider,
};
