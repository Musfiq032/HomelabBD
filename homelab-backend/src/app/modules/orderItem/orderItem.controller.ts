import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import queryFilters from '../../../shared/queryFilters';
import sendResponse from '../../../shared/sendResponse';
import { OrderItemService } from './orderItem.service';
import { IOrderItem } from './orderItem.interface';

const getAllOrderItems = catchAsync(async (req: Request, res: Response) => {
  const filters = queryFilters(
    req.query as Record<string, string | undefined>,
    req,
  );
  const result = await OrderItemService.getAllOrderItems(
    filters.filters,
    filters.queries,
  );
  sendResponse<IOrderItem[]>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Order items retrieved successfully!',
    meta: result.meta,
    data: result.data,
  });
});

const getSingleOrderItem = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await OrderItemService.getSingleOrderItem(id);

  sendResponse<IOrderItem>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Order item retrieved successfully!',
    data: result,
  });
});

const updateOrderItem = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
  const { createdBy, ...updatedData } = req.body;
  updatedData.updatedBy = req.user?._id;
  const result = await OrderItemService.updateOrderItem(id, updatedData);

  sendResponse<IOrderItem>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Order item updated successfully!',
    data: result,
  });
});

const deleteOrderItem = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await OrderItemService.deleteOrderItem(id);
  sendResponse<IOrderItem>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Order item deleted successfully!',
    data: result,
  });
});

export const OrderItemController = {
  getAllOrderItems,
  getSingleOrderItem,
  updateOrderItem,
  deleteOrderItem,
};
