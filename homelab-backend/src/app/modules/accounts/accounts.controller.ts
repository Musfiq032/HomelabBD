import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import queryFilters from '../../../shared/queryFilters';
import sendResponse from '../../../shared/sendResponse';
import { AccountsService } from './accounts.service';
import { IOrderItem } from '../orderItem/orderItem.interface';
import { IOrder } from '../order/order.interface';

const getOrderItemsServiceWiseSummary = catchAsync(
  async (req: Request, res: Response) => {
    const filters = queryFilters(
      req.query as Record<string, string | undefined>,
      req,
    );
    const result = await AccountsService.getOrderItemsServiceWiseSummary(
      filters.filters,
      filters.queries,
    );
    sendResponse<IOrderItem[]>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Order items retrieved successfully !',
      meta: result.meta,
      data: result.data,
    });
  },
);

const getOrderItemsServiceDivisionWiseSummary = catchAsync(
  async (req: Request, res: Response) => {
    const filters = queryFilters(
      req.query as Record<string, string | undefined>,
      req,
    );
    const result =
      await AccountsService.getOrderItemsServiceDivisionWiseSummary(
        filters.filters,
        filters.queries,
      );
    sendResponse<IOrderItem[]>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Order items retrieved successfully !',
      meta: result.meta,
      data: result.data,
    });
  },
);

const getOrderItemsServiceGroupWiseSummary = catchAsync(
  async (req: Request, res: Response) => {
    const filters = queryFilters(
      req.query as Record<string, string | undefined>,
      req,
    );
    const result = await AccountsService.getOrderItemsServiceGroupWiseSummary(
      filters.filters,
      filters.queries,
    );
    sendResponse<IOrderItem[]>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Order items retrieved successfully !',
      meta: result.meta,
      data: result.data,
    });
  },
);

const getOrderItemsServiceWiseOrder = catchAsync(
  async (req: Request, res: Response) => {
    const filters = queryFilters(
      req.query as Record<string, string | undefined>,
      req,
    );
    const result = await AccountsService.getOrderItemsServiceWiseOrder(
      filters.filters,
      filters.queries,
    );
    sendResponse<IOrderItem[]>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Order items retrieved successfully !',
      meta: result.meta,
      data: result.data,
    });
  },
);

const getOrderWiseServices = catchAsync(
  async (req: Request, res: Response) => {
    const filters = queryFilters(
      req.query as Record<string, string | undefined>,
      req,
    );
    const result = await AccountsService.getOrderWiseServices(
      filters.filters,
      filters.queries,
    );
    sendResponse<IOrder[]>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Order items retrieved successfully !',
      meta: result.meta,
      data: result.data,
    });
  },
);

export const AccountsController = {
  getOrderItemsServiceWiseSummary,
  getOrderItemsServiceDivisionWiseSummary,
  getOrderItemsServiceGroupWiseSummary,
  getOrderItemsServiceWiseOrder,
  getOrderWiseServices,
};
