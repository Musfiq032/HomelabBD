/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { IGenericResponse } from '../../../interfaces/common';
import { IFilters, IQueries } from '../../../interfaces/queryFilters';
import searcher from '../../../shared/searcher';
import { IOrder } from './order.interface';
import { Order } from './order.model';
import { orderSearchableFields } from './order.constant';
import { IPayment } from '../payment/payment.interface';
import { Payment } from '../payment/payment.model';
import { IRefund } from '../refund/refund.interface';
import { Refund } from '../refund/refund.model';
import generatePipeline from '../../../shared/generatePipeline';
import { Aggregate } from 'mongoose';
import { generateORDERID } from '../../../helpers/genereteID';
import { IOrderItem } from '../orderItem/orderItem.interface';
import { OrderItem } from '../orderItem/orderItem.model';
import mongoose from 'mongoose';
import { Service } from '../service/service.model';
import { Package } from '../package/package.model';

const createOrder = async (
  order: IOrder,
  orderItems: any[],
  payment: IPayment,
): Promise<IOrder | null> => {
  const ORDERID = (await generateORDERID()) as string;

  order.ORDERID = ORDERID;
  order.orderItems = ORDERID;
  order.payments = ORDERID;
  order.refunds = ORDERID;

  const orderResult = await Order.create(order);

  if (!orderResult) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Failed to create Order');
  }

  // Order items collection data
  orderItems.map((item: IOrderItem) => {
    item.createdBy = order.createdBy;
    item.service = item._id!;
    item.ORDERID = order.ORDERID;
    item.price = item.price;
    item.status = orderResult.status;
    item.reportStatus = 'not-ready';
    delete item._id; // remove the _id field
  });

  const OrderItemsResult = await OrderItem.insertMany(orderItems);

  if (!OrderItemsResult) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Failed to create Order item');
  }

  // get the service IDs from order items
  const serviceIds = orderItems.map(item => item.service);

  // generate bulk operations to increment bookCount by 1
  const bulkOps = serviceIds.map(serviceId => ({
    updateOne: {
      filter: { _id: serviceId },
      update: { $inc: { bookCount: 1 } },
    },
  }));

  // perform bulkWrite
  await Service.bulkWrite(bulkOps);

  // update bookCount in the package if the order has a package
  if (order.package) {
    await Package.updateOne({ _id: order.package }, { $inc: { bookCount: 1 } });
  }

  if (order.receivedAmount > 0) {
    // Payments collection data
    payment.ORDERID = order.ORDERID;
    payment.amount = order.receivedAmount;
    payment.discountAmount = order.discountAmount;
    payment.discountPercent = order.discountPercent;
    payment.createdBy = order.createdBy;
    payment.paymentType = 'new';

    const paymentResult = await Payment.create(payment);

    if (!paymentResult) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        'Failed to create Order payment',
      );
    }
  }

  const result = orderResult;

  return result;
};

const getAllOrders = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IOrder[]>> => {
  const conditions = searcher(filters, orderSearchableFields);

  const { limit = 10, skip, fields, sort, nestedFilter = true } = queries;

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
    {
      $lookup: {
        from: 'users',
        localField: 'refundBy',
        foreignField: '_id',
        as: 'refundBy',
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
        path: '$refundBy',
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

  console.log(pipeline[pipeline.length - 1]?.$match?.$and[0]);

  const aggregationPipeline: Aggregate<IOrder[]> = Order.aggregate(pipeline);

  // Create a new pipeline without modifying the original
  const newPipelineForTotalCount = pipeline.filter(stage => {
    // Check for presence of $skip or $limit
    return !('$skip' in stage) && !('$limit' in stage);
  });
  const countPipeline = [...newPipelineForTotalCount, { $count: 'total' }];

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    Order.aggregate(countPipeline).exec(),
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

const getMyOrders = async (
  userId: string,
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IOrder[]>> => {
  const conditions = searcher(filters, orderSearchableFields);

  const { limit = 10, skip, fields, sort, nestedFilter = true } = queries;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const initialPipeline: any[] = [
    {
      $match: { createdBy: new mongoose.Types.ObjectId(userId) },
    },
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
        from: 'packages',
        localField: 'package',
        foreignField: '_id',
        as: 'package',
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
        path: '$package',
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

  const aggregationPipeline: Aggregate<IOrder[]> = Order.aggregate(pipeline);

  // Create a new pipeline without modifying the original
  const newPipelineForTotalCount = pipeline.filter(stage => {
    // Check for presence of $skip or $limit
    return !('$skip' in stage) && !('$limit' in stage);
  });
  const countPipeline = [...newPipelineForTotalCount, { $count: 'total' }];

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    Order.aggregate(countPipeline).exec(),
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

const getSingleOrder = async (id: string): Promise<IOrder | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0); // Start of the day

  const result = await Order.aggregate([
    {
      $match: { ORDERID: id },
    },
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
            },
          },
          {
            $project: {
              service: { $arrayElemAt: ['$service.name', 0] }, // Extracts only the first service name
              servicePeriod: { $arrayElemAt: ['$service.servicePeriod', 0] }, //get the service period
              price: 1,
            },
          },
        ],
      },
    },
    {
      $lookup: {
        from: 'packages',
        localField: 'package',
        foreignField: '_id',
        as: 'package',
        pipeline: [
          {
            $project: {
              name: 1,
              imgURL: 1,
            },
          },
        ],
      },
    },
    {
      $unwind: {
        path: '$package',
        preserveNullAndEmptyArrays: true,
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
              imgURL: 1,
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
        from: 'assignedproviders',
        localField: 'ORDERID',
        foreignField: 'ORDERID',
        as: 'assignedProviders',
        pipeline: [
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
                    email: 1,
                  },
                },
              ],
            },
          },
          {
            $project: {
              _id: 1,
              scheduledDate: 1,
              timeSlot: 1,
              status: 1,
              provider: { $arrayElemAt: ['$provider', 0] }, // Flatten provider array
            },
          },
        ],
      },
    },
    {
      $lookup: {
        from: 'payments',
        localField: 'payments',
        foreignField: 'ORDERID',
        as: 'payments',
        pipeline: [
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
        ],
      },
    },
    {
      $lookup: {
        from: 'refunds',
        localField: 'refunds',
        foreignField: 'ORDERID',
        as: 'refunds',
        pipeline: [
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
        ],
      },
    },
    {
      $lookup: {
        from: 'users',
        localField: 'refundApprovedBy',
        foreignField: '_id',
        as: 'refundApprovedBy',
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
        localField: 'refundBy',
        foreignField: '_id',
        as: 'refundBy',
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

// not use. need to update if use
const updateOrder = async (
  id: string,
  payload: Partial<IOrder>,
): Promise<IOrder | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await Order.findOne({ ORDERID: id });

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Order Not found');
  }

  if (targetedData.paymentStatus === 'canceled') {
    throw new ApiError(httpStatus.NOT_FOUND, 'Order canceled');
  }

  const result = await Order.findOneAndUpdate({ ORDERID: id }, payload, {
    new: true,
  });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Can not update Order');
  }

  return result;
};

const dueCollection = async (
  id: string,
  payload: Partial<IOrder>,
  payment: IPayment,
): Promise<IOrder | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await Order.findOne({ ORDERID: id }).lean();

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Order Not found');
  }

  if (targetedData.paymentStatus === 'canceled') {
    throw new ApiError(httpStatus.NOT_FOUND, 'Order refunded');
  }

  if (!(targetedData.due > 0)) {
    throw new ApiError(httpStatus.NOT_FOUND, 'No due amount found');
  }

  if (targetedData.due < payload.receivedAmount!) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Invalid received amount!');
  }

  // due amount set
  // keep this top of total ReceivedAmount set. Otherwise it show unexpected behavior
  payload.due = parseInt(
    (targetedData.due - payload.receivedAmount!).toFixed(),
  );

  // received amount set
  const totalReceivedAmount =
    targetedData.receivedAmount + payload.receivedAmount!;

  payload.receivedAmount = totalReceivedAmount;

  if (payload.due === 0) {
    if (targetedData.discountAmount > 0) {
      payload.paymentStatus = 'discount-paid';
      await OrderItem.updateMany(
        { ORDERID: id },
        { paymentStatus: 'discount-paid' },
        {
          new: true,
        },
      );
    } else {
      payload.paymentStatus = 'paid';

      await OrderItem.updateMany(
        { ORDERID: id },
        { paymentStatus: 'paid' },
        {
          new: true,
        },
      );
    }
  } else {
    payload.paymentStatus = 'partial-paid';
    await OrderItem.updateMany(
      { ORDERID: id },
      { paymentStatus: 'partial-paid' },
      {
        new: true,
      },
    );
  }

  const paymentResult = await Payment.create(payment);

  if (!paymentResult) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Failed to create Order payment',
    );
  }

  const result = await Order.findOneAndUpdate({ ORDERID: id }, payload, {
    new: true,
  });

  return result;
};

const refundOrder = async (
  id: string,
  payload: Partial<IOrder>,
  refund: IRefund,
): Promise<IOrder | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await Order.findOne({ ORDERID: id });

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Order Not found');
  }

  if (targetedData.paymentStatus === 'canceled') {
    throw new ApiError(httpStatus.NOT_FOUND, 'Order already canceled');
  }

  payload.refundAmount = targetedData.receivedAmount;
  payload.due = 0;

  // update Order items
  await OrderItem.updateMany(
    { ORDERID: id },
    {
      status: 'canceled',
      reportStatus: 'canceled',
    },
    {
      new: true,
    },
  ).exec();

  const result = await Order.findOneAndUpdate({ ORDERID: id }, payload, {
    new: true,
  });

  // Refund collection data
  refund.ORDERID = id;
  refund.amount = targetedData.receivedAmount;
  refund.createdBy = payload.updatedBy!;
  refund.refundMethod = refund.refundMethod!;

  if (refund.amount > 0) {
    const refundResult = await Refund.create(refund);

    if (!refundResult) {
      throw new ApiError(httpStatus.BAD_REQUEST, 'Failed to refund Order');
    }
  }

  return result;
};

const deleteOrder = async (id: string): Promise<IOrder | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Order id is invalid');
  }
  const result = await Order.findOneAndDelete({ ORDERID: id });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Order not found');
  }

  const OrderItemDeleteResult = await OrderItem.deleteMany({
    ORDERID: result.ORDERID,
  });

  if (!OrderItemDeleteResult) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Order Item not found');
  }

  const paymentDeleteResult = await Payment.deleteMany({
    ORDERID: result.ORDERID,
  });

  if (!paymentDeleteResult) {
    throw new ApiError(httpStatus.NOT_FOUND, 'payment not found');
  }

  const refundDeleteResult = await Refund.deleteOne({
    ORDERID: result.ORDERID,
  });

  if (!refundDeleteResult) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Refund not found');
  }

  return result;
};

const getMyReports = async (
  id: string,
  contactNo: string,
): Promise<IOrder | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0); // Start of the day

  const result = await Order.aggregate([
    {
      $match: { ORDERID: id },
    },
    {
      $match: { 'patient.contactNo': contactNo },
    },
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
            },
          },
          {
            $project: {
              service: { $arrayElemAt: ['$service.name', 0] }, // Extracts only the first service name
              servicePeriod: { $arrayElemAt: ['$service.servicePeriod', 0] }, //get the service period
              serviceId: { $arrayElemAt: ['$service._id', 0] }, //get the service object id
              reportStatus: 1,
            },
          },
        ],
      },
    },
    {
      $lookup: {
        from: 'reports',
        localField: 'ORDERID',
        foreignField: 'ORDERID',
        as: 'reports',
        pipeline: [
          {
            $project: {
              services: 1,
              reportURL: 1,
              createdAt: 1,
            },
          },
        ],
      },
    },
    {
      $lookup: {
        from: 'packages',
        localField: 'package',
        foreignField: '_id',
        as: 'package',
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
        path: '$package',
        preserveNullAndEmptyArrays: true,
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
              imgURL: 1,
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
      $limit: 1, // Limit to only retrieve one document
    },
    {
      $project: {
        ORDERID: 1,
        patient: 1,
        orderItems: 1,
        hospital: 1,
        package: 1,
        reports: 1,
        createdAt: 1,
      },
    },
  ]).exec();

  if (!result.length) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Order Not found');
  }

  return result[0];
};

export const OrderService = {
  createOrder,
  getAllOrders,
  getMyOrders,
  getSingleOrder,
  updateOrder,
  dueCollection,
  refundOrder,
  deleteOrder,
  getMyReports,
};
