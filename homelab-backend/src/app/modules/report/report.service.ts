import httpStatus from 'http-status';
import { IReport } from './report.interface';
import { Report } from './report.model';
import { reportSearchableFields } from './report.constant';
import { IFilters, IQueries } from '../../../interfaces/queryFilters';
import { IGenericResponse } from '../../../interfaces/common';
import searcher from '../../../shared/searcher';
import ApiError from '../../../errors/ApiError';
import { errorlogger } from '../../../shared/logger';
import fs from 'fs';
import path from 'path';
import { OrderItem } from '../orderItem/orderItem.model';
import generatePipeline from '../../../shared/generatePipeline';
import mongoose, { Aggregate } from 'mongoose';
import { Order } from '../order/order.model';

const createReport = async (payload: IReport): Promise<IReport> => {
  const result = await Report.create(payload);
  return result;
};

const getAllReports = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IReport[]>> => {
  const conditions = searcher(filters, reportSearchableFields);

  const { limit = 100, skip, fields, sort, nestedFilter = false } = queries;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const initialPipeline: any[] = [
    {
      $lookup: {
        from: 'orders',
        localField: 'ORDERID',
        foreignField: 'ORDERID',
        as: 'order',
        pipeline: [
          {
            $project: {
              patient: 1,
            },
          },
        ],
      },
    },
    {
      $unwind: {
        path: '$order',
        preserveNullAndEmptyArrays: true, // keep documents even if no match found
      },
    },
    {
      $lookup: {
        from: 'services',
        localField: 'services',
        foreignField: '_id',
        as: 'services',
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
        preserveNullAndEmptyArrays: true, // keep documents even if no match found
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

  const aggregationPipeline: Aggregate<IReport[]> = Report.aggregate(pipeline);

  // Create a new pipeline without modifying the original
  const newPipelineForTotalCount = pipeline.filter(stage => {
    // Check for presence of $skip or $limit
    return !('$skip' in stage) && !('$limit' in stage);
  });
  const countPipeline = [...newPipelineForTotalCount, { $count: 'total' }];

  const [result, total] = await Promise.all([
    aggregationPipeline.exec(),
    Report.aggregate(countPipeline).exec(),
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

const getSingleReport = async (id: string): Promise<IReport | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0); // Start of the day

  const result = await Report.aggregate([
    {
      $match: { _id: new mongoose.Types.ObjectId(id) },
    },
    {
      $lookup: {
        from: 'orders',
        localField: 'ORDERID',
        foreignField: 'ORDERID',
        as: 'order',
        pipeline: [
          {
            $project: {
              patient: 1,
            },
          },
        ],
      },
    },
    {
      $unwind: {
        path: '$order',
        preserveNullAndEmptyArrays: true, // keep documents even if no match found
      },
    },
    {
      $lookup: {
        from: 'services',
        localField: 'services',
        foreignField: '_id',
        as: 'services',
        pipeline: [
          {
            $project: {
              name: 1,
              servicePeriod: 1,
              code: 1,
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
    throw new ApiError(httpStatus.NOT_FOUND, 'Report Not found');
  }

  return result[0];
};

const deleteReport = async (id: string): Promise<IReport | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Report id is invalid');
  }

  const targetedData = await Report.findOne({ _id: id });

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Report not found');
  }

  const order = await Order.findOne({ ORDERID: targetedData.ORDERID });

  if (!order) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Order not found');
  }

  // Check if the deletedReport has an existing image
  if (targetedData.reportURL) {
    const filePath = path.resolve('public', 'uploads', targetedData.reportURL);

    // Delete the existing image file
    if (fs.existsSync(filePath)) {
      fs.unlink(filePath, err => {
        if (err) errorlogger.error('Error deleting file:', err);
      });
    }
  }

  if (order?.status !== 'canceled') {
    // update the order items report status
    await OrderItem.updateMany(
      {
        ORDERID: targetedData.ORDERID,
        service: { $in: targetedData.services },
      },
      {
        reportStatus: 'not-ready',
      },
    );

    const readyOrderItems = await OrderItem.find({
      ORDERID: targetedData.ORDERID,
      reportStatus: 'ready',
    }).lean();

    if (!(readyOrderItems.length > 0)) {
      order.status = 'processing';
      await order.save();
    }
  }

  const result = await Report.findOneAndDelete({ _id: id });

  return result;
};

export const ReportService = {
  createReport,
  getAllReports,
  getSingleReport,
  deleteReport,
};
