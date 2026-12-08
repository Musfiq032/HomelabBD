import { Request, Response } from 'express';
import httpStatus from 'http-status';
import { ReportService } from './report.service';
import { IReport } from './report.interface';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import queryFilters from '../../../shared/queryFilters';
import { deleteRequestFiles } from '../../../helpers/deleteRequestFiles';
import { OrderItem } from '../orderItem/orderItem.model';
import { Order } from '../order/order.model';
import { Notification } from '../notification/notification.model';
import { io } from '../../../server';
import { User } from '../user/user.model';
import sendSMS from '../../../helpers/sendSMS';

const createReport = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;
  payload.createdBy = req.user?._id;

  if (!req.file) {
    throw new Error('Report not found!');
  }

  const checks = payload.services.map((service: any) =>
    OrderItem.findOne({ ORDERID: payload.ORDERID, service: service }),
  );

  const orderItems = await Promise.all(checks);

  for (const orderItem of orderItems) {
    if (!orderItem) {
      deleteRequestFiles(req);
      throw new Error('Test not found!');
    }
    if (orderItem.reportStatus === 'ready') {
      deleteRequestFiles(req);
      throw new Error('Report already uploaded!');
    }
    if (orderItem.reportStatus === 'canceled') {
      deleteRequestFiles(req);
      throw new Error('Order canceled!');
    }
  }

  if (req.file) {
    payload.reportURL = `${req?.file?.fieldname}/${req?.file?.filename}`;
  }

  const MAX_FILE_SIZE = 5 * 1024 * 1024; //5 mb max

  if (req.file.size > MAX_FILE_SIZE) {
    deleteRequestFiles(req); // Safely delete the file from disk
    throw new Error(
      `File size exceeds ${Number(MAX_FILE_SIZE / 1024 / 1024)}MB limit.`,
    );
  }

  // update matched report status
  await OrderItem.updateMany(
    { ORDERID: payload.ORDERID, service: { $in: payload.services } },
    {
      reportStatus: 'ready',
    },
  );

  //update order status if all reports are ready
  const unReadyOrderItems = await OrderItem.find({
    ORDERID: payload.ORDERID,
    reportStatus: { $in: ['not-ready'] },
  });

  if (unReadyOrderItems.length == 0) {
    const order = await Order.findOneAndUpdate(
      { ORDERID: payload.ORDERID },
      {
        status: 'complete',
      },
      { new: true },
    );

    // notification crate if order created by patient
    const user = await User.findOne({ _id: order?.createdBy });

    // send sms after complete a order
    sendSMS(
      order?.patient?.contactNo,
      `(Homelab BD) Your test report is ready. Visit www.homelabbd.com/report-login . Use Invoice ID: ${order?.ORDERID} and Phone: ${order?.patient?.contactNo} to download`,
    );

    if (user && user?.role === 'patient') {
      try {
        const notification = await Notification.create({
          message:
            'Homelab BD: Your diagnostic test report is now ready for download.',
          link: '/order',
          accessType: 'user',
          user: order?.createdBy,
        });

        if (notification) {
          if (io) {
            io.emit('notificationCreated', notification);
          }
        }
      } finally {
      }
    }
  } else {
    await Order.findOneAndUpdate(
      { ORDERID: payload.ORDERID },
      {
        status: 'report-delivered',
      },
      { new: true },
    );
  }

  const result = await ReportService.createReport(payload);

  sendResponse<IReport>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Report create successfully!',
    data: result,
  });
});

const getAllReports = catchAsync(async (req: Request, res: Response) => {
  const filters = queryFilters(
    req.query as Record<string, string | undefined>,
    req,
  );
  const result = await ReportService.getAllReports(
    filters.filters,
    filters.queries,
  );
  sendResponse<IReport[]>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Report retrieved successfully!',
    meta: result.meta,
    data: result.data,
  });
});

const getSingleReport = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await ReportService.getSingleReport(id);

  sendResponse<IReport>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Report retrieved successfully!',
    data: result,
  });
});

const deleteReport = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await ReportService.deleteReport(id);
  sendResponse<IReport>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Report deleted successfully!',
    data: result,
  });
});

export const ReportController = {
  createReport,
  getAllReports,
  getSingleReport,
  deleteReport,
};
