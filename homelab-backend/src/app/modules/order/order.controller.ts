/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-unused-vars */
import { Request, Response } from 'express';
import httpStatus, { status } from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import queryFilters from '../../../shared/queryFilters';
import sendResponse from '../../../shared/sendResponse';
import { OrderService } from './order.service';
import { IOrder } from './order.interface';
import calculateAmountToPercentage from '../../../helpers/calculateAmountToPercentage';
import calculatePercentageToAmount from '../../../helpers/calculatePercentageToAmount';
import { Hospital } from '../hospital/hospital.model';
import { Service } from '../service/service.model';
import { Types } from 'mongoose';
import { Package } from '../package/package.model';
import { applyCoupon } from '../coupon/coupon.lib';
import { Coupon } from '../coupon/coupon.model';
import { removeEmptyFields } from '../../../helpers/removeEmptyFields';

import { io } from '../../../server';
import { Notification } from '../notification/notification.model';
import sendSMS from '../../../helpers/sendSMS';

const createOrder = catchAsync(async (req: Request, res: Response) => {
  const {
    orderItems,
    payment,
    refundApprovedBy,
    refundBy,
    updatedBy,
    commissionStatus,
    hospitalBillStatus,
    ...order
  } = req.body;
  order.createdBy = req.user?._id;

  // check hospital
  const hospitalDocs = await Hospital.findById(order.hospital)
    .select('code')
    .lean();

  if (!hospitalDocs) {
    throw new Error('Invalid hospital!');
  }

  let services: any[];
  let receivedAmount: any = !['patient', 'provider'].includes(req.user?.role)
    ? order.receivedAmount
      ? order.receivedAmount
      : 0
    : 0;

  let discountPercent: any = !['patient', 'provider'].includes(req.user?.role)
    ? order.discountPercent || 0
    : 0;

  let discountAmount: any = !['patient', 'provider'].includes(req.user?.role)
    ? order.discountAmount || 0
    : 0;

  let subtotal: number = 0;
  let total: number = 0;

  if (order.type === 'regular') {
    // check the service
    services = await Service.aggregate([
      {
        $match: {
          _id: { $in: orderItems.map((id: any) => new Types.ObjectId(id)) },
          'priceVariant.code': hospitalDocs.code,
        },
      },
      {
        $addFields: {
          matchedPriceVariant: {
            $first: {
              $filter: {
                input: '$priceVariant',
                as: 'variant',
                cond: { $eq: ['$$variant.code', hospitalDocs.code] },
              },
            },
          },
        },
      },
      {
        $project: {
          name: 1,
          price: '$matchedPriceVariant.price',
          discountPercent: '$matchedPriceVariant.discount',
          discountAmount: {
            $cond: {
              if: {
                $and: [
                  { $isNumber: '$matchedPriceVariant.price' },
                  { $isNumber: '$matchedPriceVariant.discount' },
                ],
              },
              then: {
                $multiply: [
                  '$matchedPriceVariant.price',
                  { $divide: ['$matchedPriceVariant.discount', 100] },
                ],
              },
              else: 0,
            },
          },
        },
      },
    ]);

    if (order?.source === 'online') {
      const totals = services.reduce(
        (acc, item) => {
          acc.totalPrice += item.price;
          acc.totalDiscount += item.discountAmount;
          return acc;
        },
        { totalPrice: 0, totalDiscount: 0 },
      );

      subtotal = totals?.totalPrice;
      discountPercent = calculateAmountToPercentage(
        totals.totalDiscount,
        subtotal,
      );
      discountAmount = 0;
    }

    delete order.package;
  } else {
    // get the package and match service and hospital
    // set the services and discountPercentage from the package
    const packageDocs = await Package.findById({ _id: order.package })
      .select('services discountPercentage hospital')
      .lean();
    if (!packageDocs) {
      throw new Error('invalid package');
    }

    const hospitalDocs = await Hospital.findById(packageDocs.hospital)
      .select('code')
      .lean();

    if (!hospitalDocs) {
      throw new Error('Invalid hospital!');
    }

    services = await Service.aggregate([
      {
        $match: {
          _id: {
            $in: packageDocs.services.map((id: any) => new Types.ObjectId(id)),
          },
          'priceVariant.code': hospitalDocs.code,
        },
      },
      {
        $addFields: {
          matchedPriceVariant: {
            $first: {
              $filter: {
                input: '$priceVariant',
                as: 'variant',
                cond: { $eq: ['$$variant.code', hospitalDocs.code] },
              },
            },
          },
        },
      },
      {
        $project: {
          _id: 1,
          name: 1,
          price: '$matchedPriceVariant.price',
        },
      },
    ]);
    discountPercent = packageDocs.discountPercentage;
    discountAmount = 0;
    order.hospital = hospitalDocs._id; // set the hospital from the package
  }

  // set subtotal
  if (!services?.length) {
    throw new Error('No service match with this hospoital!');
  }
  subtotal = services.reduce((sum: any, item: any) => sum + item.price, 0);

  // apply coupon
  if (req.body.coupon) {
    const { discountAmount: discountAmountFromCoupon } = await applyCoupon({
      code: req.body.coupon,
      userId: req.user?._id,
      subtotal: subtotal,
    });
    discountAmount =
      discountAmountFromCoupon +
      calculatePercentageToAmount(discountPercent, subtotal); // service default discount + coupon discount
    discountPercent = 0;
    order.coupon = req.body.coupon;
  }

  if (discountAmount > 0 && discountPercent > 0) {
    throw new Error(
      'Disount amount and discount percentage both are not acceptable together',
    );
  }

  if (discountAmount < 0 || discountPercent < 0) {
    throw new Error('Discount can not be negative value');
  }

  if (discountAmount === 0 || discountPercent === 0) {
    order.total =
      subtotal - discountAmount + order.collectionCharge + order.materialCost;
    total =
      subtotal - discountAmount + order.collectionCharge + order.materialCost;
  }

  if (discountAmount > 0) {
    if (discountAmount > subtotal) {
      throw new Error('Disount amount can not larger than subtotal');
    } else {
      order.total =
        subtotal - discountAmount + order.collectionCharge + order.materialCost;
      total =
        subtotal - discountAmount + order.collectionCharge + order.materialCost;
      order.discountPercent = calculateAmountToPercentage(
        discountAmount,
        subtotal,
      );
      discountPercent = order.discountPercent;
    }
  } else if (discountPercent > 0) {
    order.discountAmount = calculatePercentageToAmount(
      discountPercent,
      subtotal,
    );

    order.total =
      subtotal -
      order.discountAmount +
      order.collectionCharge +
      order.materialCost;
    total =
      subtotal -
      order.discountAmount +
      order.collectionCharge +
      order.materialCost;

    discountAmount = order.discountAmount;
  }

  // payment status change
  if (receivedAmount > total || receivedAmount < 0) {
    throw new Error('Invalid received amount');
  } else {
    if ((discountAmount > 0 || discountPercent > 0) && total === 0) {
      order.paymentStatus = 'free';
    } else if (order.discountAmount > 0) {
      if (receivedAmount === total) {
        order.paymentStatus = 'discount-paid';
      } else if (receivedAmount === 0) {
        order.paymentStatus = 'unpaid';
      } else if (receivedAmount < total) {
        order.paymentStatus = 'partial-paid';
      } else {
        order.paymentStatus = 'unpaid';
      }
    } else {
      if (receivedAmount === 0) {
        order.paymentStatus = 'unpaid';
      } else if (receivedAmount < total) {
        order.paymentStatus = 'partial-paid';
      } else {
        order.paymentStatus = 'paid';
      }
    }
  }

  // set the order amounts
  order.due = total - receivedAmount;
  order.subtotal = subtotal;
  order.discountAmount = discountAmount;
  order.discountPercent = discountPercent;
  order.total = total;

  // set the order status
  if (req.user?.role === 'patient') {
    order.status = 'pending';
  } else {
    order.status = 'confirmed';
  }

  const createOrderResult: any = await OrderService.createOrder(
    order,
    services,
    payment,
  );

  const ORDERID = createOrderResult?.ORDERID;

  if (!ORDERID) {
    throw new Error('Can not create order');
  }

  // update cooupon usage log
  if (createOrderResult?.coupon) {
    await Coupon.updateOne(
      { code: createOrderResult?.coupon },
      {
        $push: { usageLogs: { user: req?.user?._id } },
      },
    );
  }

  // for print refetch data with details
  const result = await OrderService.getSingleOrder(ORDERID);

  try {
    // send SMS after a successfull order
    sendSMS(
      `${result?.patient?.contactNo}`,
      `Homelab BD: Your order #${ORDERID} has been placed successfully.`,
    );
  } finally {
  }

  if (req.user && req.user.role === 'patient') {
    // broadcast new data to all connected clients

    if (io) {
      io.emit('orderCreated', result);
    }

    if (result?.status === 'pending') {
      try {
        const notification = await Notification.create({
          createdBy: req.user?._id,
          accessType: 'admin',
          message: 'New Order! Wating for confirmation',
          link: `/user/order`,
        });

        if (notification) {
          if (io) {
            io.emit('notificationCreated', notification);
          }
        }
      } finally {
      }
    }
  }

  sendResponse<IOrder>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Order create successfully!',
    data: result,
  });
});

const getAllOrders = catchAsync(async (req: Request, res: Response) => {
  const filters = queryFilters(
    req.query as Record<string, string | undefined>,
    req,
  );
  const result = await OrderService.getAllOrders(
    filters.filters,
    filters.queries,
  );
  sendResponse<IOrder[]>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Order retrieved successfully!',
    meta: result.meta,
    data: result.data,
  });
});

const getMyOrders = catchAsync(async (req: Request, res: Response) => {
  const filters = queryFilters(
    req.query as Record<string, string | undefined>,
    req,
  );
  const result = await OrderService.getMyOrders(
    req.user!._id,
    filters.filters,
    filters.queries,
  );
  sendResponse<IOrder[]>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Order retrieved successfully!',
    meta: result.meta,
    data: result.data,
  });
});

const getSingleOrder = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await OrderService.getSingleOrder(id);

  sendResponse<IOrder>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Order retrieved successfully!',
    data: result,
  });
});

const updateOrder = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const {
    ORDERID: payloadORDERID,
    subtotal,
    discountAmount,
    discountPercent,
    total,
    receivedAmount,
    due,
    orderItems,
    payments,
    refunds,
    paymentStatus,
    status: orderStatus,
    refundApprovedBy,
    refundBy,
    refundAmount,
    refundNote,
    createdBy,
    updatedBy,
    referredBy,
    sampleCollectionDate,
    timeSlot,
    note,
    patient,
    type,
    reportMode,
    HID,
    ...order
  } = req.body;

  const updatedData: any = {
    status: orderStatus,
    patient: patient,
    updatedBy: req.user?._id,
    note: note,
    HID: HID,
    sampleCollectionDate: sampleCollectionDate,
    timeSlot: timeSlot,
    referredBy: referredBy,
  };

  const nonEmptyUpdatedData = removeEmptyFields(updatedData);
  if (patient) {
    nonEmptyUpdatedData.patient = patient;
  }

  const updateOrderResult = await OrderService.updateOrder(
    id,
    nonEmptyUpdatedData,
  );

  const ORDERID = updateOrderResult?.ORDERID;

  if (!ORDERID) {
    throw new Error('Can not update order');
  }

  // for print refetch data with details
  const result = await OrderService.getSingleOrder(ORDERID);

  sendResponse<IOrder>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Order updated successfully!',
    data: result,
  });
});

const dueCollection = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const user = req.user?._id;
  const { receivedAmount, payment } = req.body;

  const updatedData: Partial<IOrder> = {
    updatedBy: user,
    receivedAmount,
  };

  // Payments collection data
  payment.ORDERID = id;
  payment.amount = receivedAmount;
  payment.discountAmount = 0;
  payment.discountPercent = 0;
  payment.createdBy = user;
  payment.paymentType = 'due';

  const dueCollectionResult = await OrderService.dueCollection(
    id,
    updatedData,
    payment,
  );

  const ORDERID = dueCollectionResult?.ORDERID;

  if (!ORDERID) {
    throw new Error('Can not create order');
  }

  // for print refetch data with details
  const result = await OrderService.getSingleOrder(ORDERID);

  sendResponse<IOrder>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Order due collection successfully!',
    data: result,
  });
});

const refundOrder = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const user = req.user?._id;
  const { refund } = req.body;

  const orderUpdatedData: Partial<IOrder> = {
    updatedBy: user,
    paymentStatus: 'canceled',
    status: 'canceled',
    refundBy: user,
  };

  // Refund collection data
  refund.ORDERID = id;
  refund.createdBy = user;

  const refundResult = await OrderService.refundOrder(
    id,
    orderUpdatedData,
    refund,
  );

  const ORDERID = refundResult?.ORDERID;

  if (!ORDERID) {
    throw new Error('Can not refund order');
  }

  // for print refetch data with details
  const result = await OrderService.getSingleOrder(ORDERID);

  sendResponse<IOrder>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Order refund successfully!',
    data: result,
  });
});

const deleteOrder = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await OrderService.deleteOrder(id);
  sendResponse<IOrder>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Order deleted successfully!',
    data: result,
  });
});

const getMyReports = catchAsync(async (req: Request, res: Response) => {
  const { ORDERID, contactNo } = req.body;

  const result = await OrderService.getMyReports(ORDERID, contactNo);

  sendResponse<IOrder>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Report retrieved successfully!',
    data: result,
  });
});

export const OrderController = {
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
