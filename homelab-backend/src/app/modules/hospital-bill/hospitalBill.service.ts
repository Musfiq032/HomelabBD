import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { IGenericResponse } from '../../../interfaces/common';
import { IFilters, IQueries } from '../../../interfaces/queryFilters';
import searcher from '../../../shared/searcher';
import { IHospitalBill } from './hospitalBill.interface';
import { HospitalBill } from './hospitalBill.model';
import { Aggregate, Types } from 'mongoose';
import generatePipeline from '../../../shared/generatePipeline';
import { hospitalBillSearchableFields } from './hospitalBill.constant';
import { Hospital } from '../hospital/hospital.model';
import { Order } from '../order/order.model';

const getTotalHospitalBill = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IHospitalBill[]>> => {
  const conditions = searcher(filters, hospitalBillSearchableFields);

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

  const aggregationPipeline: Aggregate<IHospitalBill[]> =
    HospitalBill.aggregate(pipeline);

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    HospitalBill.aggregate([{ $match: conditions }, { $count: 'total' }]),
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

const createHospitalBill = async (
  payload: IHospitalBill,
): Promise<IHospitalBill> => {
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

  if (order?.hospitalBillStatus === 'paid') {
    throw new ApiError(httpStatus.IM_USED, 'Bill already paid!');
  }

  const result = HospitalBill.create(payload);

  order.hospitalBillStatus = 'paid';
  await order.save();

  return result;
};

const getAllHospitalsBill = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IHospitalBill[]>> => {
  const conditions = searcher(filters, hospitalBillSearchableFields);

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
              email: 1,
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

  const aggregationPipeline: Aggregate<IHospitalBill[]> =
    HospitalBill.aggregate(pipeline);

  // Create a new pipeline without modifying the original
  const newPipelineForTotalCount = pipeline.filter(stage => {
    // Check for presence of $skip or $limit
    return !('$skip' in stage) && !('$limit' in stage);
  });
  const countPipeline = [...newPipelineForTotalCount, { $count: 'total' }];

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    HospitalBill.aggregate(countPipeline).exec(),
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

const getSingleHospitalBill = async (
  id: string,
): Promise<IHospitalBill | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await HospitalBill.aggregate([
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

const updateHospitalBill = async (
  id: string,
  payload: Partial<IHospitalBill>,
): Promise<IHospitalBill | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await HospitalBill.findById(id);

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'No data found!');
  }

  const result = await HospitalBill.findOneAndUpdate({ _id: id }, payload, {
    new: true,
  });

  return result;
};

const deleteHospitalBill = async (
  id: string,
): Promise<IHospitalBill | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Id is invalid');
  }

  const result = await HospitalBill.findOneAndDelete({ _id: id });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'No data found');
  }

  // update the bill status
  await Order.findOneAndUpdate(
    { ORDERID: result?.ORDERID },
    { hospitalBillStatus: 'unpaid' },
  );

  return result;
};

export const HospitalBillService = {
  getTotalHospitalBill,
  createHospitalBill,
  getAllHospitalsBill,
  getSingleHospitalBill,
  updateHospitalBill,
  deleteHospitalBill,
};
