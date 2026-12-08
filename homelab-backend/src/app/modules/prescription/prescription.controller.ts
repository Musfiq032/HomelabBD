import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import queryFilters from '../../../shared/queryFilters';
import sendResponse from '../../../shared/sendResponse';
import { errorlogger } from '../../../shared/logger';
import { deleteRequestFiles } from '../../../helpers/deleteRequestFiles';
import fs from 'fs';
import path from 'path';
import { PrescriptionService } from './prescription.service';
import { IPrescription } from './prescription.interface';
import { Prescription } from './prescription.model';
import { io } from '../../../server';

const createPrescription = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;
  payload.createdBy = req.user?._id

  if (!req.file) {
    throw new Error('Prescription image is required');
  }

  const MAX_FILE_SIZE = 5 * 1024 * 1024; //5 mb max

  if (req.file.size > MAX_FILE_SIZE) {
    deleteRequestFiles(req); // Safely delete the file from disk
    throw new Error(
      `File size exceeds ${Number(MAX_FILE_SIZE / 1024 / 1024)}MB limit.`,
    );
  }

  if (req.file) {
    payload.imgURL = `${req?.file?.fieldname}/${req?.file?.filename}`;
  }

  const result = await PrescriptionService.createPrescription(payload);

  if(result){
      if (io) {
        io.emit('prescriptionUploaded', result);
      }
  }

  sendResponse<IPrescription>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Prescription create successfully!',
    data: result,
  });
});

const getAllPrescriptions = catchAsync(async (req: Request, res: Response) => {
  const filters = queryFilters(
    req.query as Record<string, string | undefined>,
    req,
  );
  const result = await PrescriptionService.getAllPrescriptions(
    filters.filters,
    filters.queries,
  );
  sendResponse<IPrescription[]>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Prescription retrieved successfully!',
    meta: result.meta,
    data: result.data,
  });
});

const getSinglePrescription = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await PrescriptionService.getSinglePrescription(id);

    sendResponse<IPrescription>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Prescription retrieved successfully!',
      data: result,
    });
  },
);

const updatePrescription = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  // Find the targeted Prescription
  const targetedData = await Prescription.findOne({ _id: id }).select(
    'name _id imgURL',
  );

  if (!targetedData) {
    if (req.file) {
      deleteRequestFiles(req);
    }
    throw new Error('No Prescription found!');
  }

  // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
  const { createdBy, ...updatedData } = req.body;
  updatedData.updatedBy = req.user?._id;
  updatedData.resolvedBy = req.user?._id;

  // Update with the new image if uploaded
  if (req.file) {
    // Upload new imgURL
    updatedData.imgURL = `${req.file.fieldname}/${req.file.filename}`;

    // Check if the targetedData has an existing image
    if (targetedData.imgURL) {
      const filePath = path.resolve('public', 'uploads', targetedData.imgURL);

      // Delete the existing image file
      if (fs.existsSync(filePath)) {
        fs.unlink(filePath, err => {
          if (err) errorlogger.error('Error deleting file:', err);
        });
      }
    }
  }

  const result = await PrescriptionService.updatePrescription(id, updatedData);

  sendResponse<IPrescription>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Prescription updated successfully!',
    data: result,
  });
});

const resolvedPrescription = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const payload = {
    resolvedBy: req.user?._id,
    status: 'resolved' as 'resolved',
  };

  const result = await PrescriptionService.resolvedPrescription(id, payload);

  sendResponse<IPrescription>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Prescription resolved successfully!',
    data: result,
  });
});

const deletePrescription = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const result = await PrescriptionService.deletePrescription(id);
  sendResponse<IPrescription>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Prescription deleted successfully!',
    data: result,
  });
});

export const PrescriptionController = {
  createPrescription,
  getAllPrescriptions,
  getSinglePrescription,
  updatePrescription,
  resolvedPrescription,
  deletePrescription,
};
