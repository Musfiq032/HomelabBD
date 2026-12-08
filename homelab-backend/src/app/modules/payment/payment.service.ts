import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { IGenericResponse } from '../../../interfaces/common';
import { IFilters, IQueries } from '../../../interfaces/queryFilters';
import searcher from '../../../shared/searcher';
import { IPayment } from './payment.interface';
import { Payment } from './payment.model';
import { paymentSearchableFields } from './payment.constant';
import generatePipeline from '../../../shared/generatePipeline';
import { Aggregate } from 'mongoose';

const getTotalPayments = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IPayment[]>> => {
  const conditions = searcher(filters, paymentSearchableFields);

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
      $lookup: {
        from: 'orders',
        localField: 'ORDERID',
        foreignField: 'ORDERID',
        as: 'orderDetails',
      },
    },
    {
      $unwind: '$orderDetails',
    },
    {
      $group: {
        _id: null, // No grouping key — single combined result
        totalAmount: { $sum: '$amount' },
        patientIds: { $addToSet: '$orderDetails._id' },
        uniqueOrders: { $addToSet: '$orderDetails.ORDERID' },
      },
    },
    {
      $lookup: {
        from: 'orders',
        localField: 'uniqueOrders',
        foreignField: 'ORDERID',
        as: 'uniqueOrderDetails',
      },
    },
    {
      $project: {
        _id: 0,
        totalAmount: 1,
        totalPatients: { $size: '$patientIds' },
        subtotal: { $sum: '$uniqueOrderDetails.subtotal' },
        discountAmount: { $sum: '$uniqueOrderDetails.discountAmount' },
        collectionCharge: { $sum: '$uniqueOrderDetails.collectionCharge' },
        materialCost: { $sum: '$uniqueOrderDetails.materialCost' },
        total: { $sum: '$uniqueOrderDetails.total' },
        receivedAmount: { $sum: '$uniqueOrderDetails.receivedAmount' },
        due: { $sum: '$uniqueOrderDetails.due' },
        refundAmount: { $sum: '$uniqueOrderDetails.refundAmount' },
      },
    },
  );

  const aggregationPipeline: Aggregate<IPayment[]> =
    Payment.aggregate(pipeline);

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    Payment.aggregate([{ $match: conditions }, { $count: 'total' }]),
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

const getAllPayments = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IPayment[]>> => {
  const conditions = searcher(filters, paymentSearchableFields);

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
              role: 1,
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

  const aggregationPipeline: Aggregate<IPayment[]> =
    Payment.aggregate(pipeline);

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    Payment.aggregate([{ $match: conditions }, { $count: 'total' }]),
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

const getSinglePayment = async (id: string): Promise<IPayment | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await Payment.findById(id)
    .populate({
      path: 'ORDERID', // Assuming ORDERID is the field in Payment model to link ORDER
      model: 'ORDER', // The model name for the Order
    })
    .populate('createdBy')
    .populate('updatedBy');

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Payment Not found');
  }

  return result;
};

const updatePayment = async (
  id: string,
  payload: Partial<IPayment>,
): Promise<IPayment | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await Payment.findOne({ ORDERID: id });

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Payment Not found');
  }

  const result = await Payment.findOneAndUpdate({ ORDERID: id }, payload, {
    new: true,
  });

  return result;
};

const deletePayment = async (id: string): Promise<IPayment | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Payment id is invalid');
  }
  const result = await Payment.findOneAndDelete({ ORDERID: id });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Payment not found');
  }

  return result;
};

export const PaymentService = {
  getTotalPayments,
  getAllPayments,
  getSinglePayment,
  updatePayment,
  deletePayment,
};
