import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import queryFilters from '../../../shared/queryFilters';
import sendResponse from '../../../shared/sendResponse';
import { HospitalBillService } from './hospitalBill.service';
import { IHospitalBill } from './hospitalBill.interface';

const getTotalHospitalBill = catchAsync(
  async (req: Request, res: Response) => {
    const filters = queryFilters(
      req.query as Record<string, string | undefined>,
      req,
    );
    const result = await HospitalBillService.getTotalHospitalBill(
      filters.filters,
      filters.queries,
    );
    sendResponse<IHospitalBill[]>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Total hospital bill retrieved successfully!',
      meta: result.meta,
      data: result.data,
    });
  },
);

const createHospitalBill = catchAsync(
  async (req: Request, res: Response) => {
    const { status, ...payload } = req.body;

    payload.createdBy = req.user?._id;

    const result =
      await HospitalBillService.createHospitalBill(payload);

    sendResponse<IHospitalBill>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Hospital bill successfully!',
      data: result,
    });
  },
);

const getAllHospitalsBill = catchAsync(
  async (req: Request, res: Response) => {
    const filters = queryFilters(
      req.query as Record<string, string | undefined>,
      req,
    );
    const result = await HospitalBillService.getAllHospitalsBill(
      filters.filters,
      filters.queries,
    );
    sendResponse<IHospitalBill[]>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Hospital bill successfully!',
      meta: result.meta,
      data: result.data,
    });
  },
);

const getSingleHospitalBill = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const result =
      await HospitalBillService.getSingleHospitalBill(id);

    sendResponse<IHospitalBill>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Hospital bill retrieved successfully!',
      data: result,
    });
  },
);

const updateHospitalBill = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
    const { createdBy, ...updatedData } = req.body;
    updatedData.updatedBy = req.user?._id;
    const result = await HospitalBillService.updateHospitalBill(
      id,
      updatedData,
    );

    sendResponse<IHospitalBill>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Hospital bill updated successfully!',
      data: result,
    });
  },
);

const deleteHospitalBill = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await HospitalBillService.deleteHospitalBill(id);
    sendResponse<IHospitalBill>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Hospital bill deleted successfully!',
      data: result,
    });
  },
);

export const HospitalBillController = {
  getTotalHospitalBill,
  createHospitalBill,
  getAllHospitalsBill,
  getSingleHospitalBill,
  updateHospitalBill,
  deleteHospitalBill,
};
