import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import queryFilters from '../../../shared/queryFilters';
import sendResponse from '../../../shared/sendResponse';
import { HospitalService } from './hospital.service';
import { IHospital } from './hospital.interface';
import { Hospital } from './hospital.model';
import { deleteRequestFiles } from '../../../helpers/deleteRequestFiles';
import fs from 'fs';
import path from 'path';
import { errorlogger } from '../../../shared/logger';
import { Service } from '../service/service.model';

const createHospital = catchAsync(async (req: Request, res: Response) => {
  const targetedData = await Hospital.findOne({
    name: req.body?.name,
  }).select('name');

  if (targetedData) {
    if (req.file) {
      deleteRequestFiles(req);
    }
    throw new Error('Hospital already exist!');
  }

  const payload = req.body;

  payload.createdBy = req?.user?._id;

  if (req.file) {
    payload.imgURL = `${req?.file?.fieldname}/${req?.file?.filename}`;
  }

  const result = await HospitalService.createHospital(payload);

  sendResponse<IHospital>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Hospital create successfully!',
    data: result,
  });
});

const getAllHospitals = catchAsync(async (req: Request, res: Response) => {
  const filters = queryFilters(
    req.query as Record<string, string | undefined>,
    req,
  );
  const result = await HospitalService.getAllHospitals(
    filters.filters,
    filters.queries,
  );
  sendResponse<IHospital[]>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Hospital retrieved successfully!',
    meta: result.meta,
    data: result.data,
  });
});

const getSingleHospital = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await HospitalService.getSingleHospital(id);

  sendResponse<IHospital>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Hospital retrieved successfully!',
    data: result,
  });
});

const updateHospital = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  // Find the targeted hospital
  const hospital = await Hospital.findOne({ _id: id }).select(
    'name _id imgURL',
  );

  if (!hospital) {
    if (req.file) {
      deleteRequestFiles(req);
    }
    throw new Error('No hospital found!');
  }

  // Check if the hospital name already exists
  const existingHospital = await Hospital.findOne({
    name: req.body?.name,
  }).select('name');
  // If the hospital name exists and it's not the same as the current hospital
  if (existingHospital && existingHospital._id.toString() !== id) {
    if (req.file) {
      deleteRequestFiles(req);
    }
    throw new Error('Hospital name already exists!');
  }

  // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
  const { createdBy, code, ...updatedData } = req.body;
  updatedData.updatedBy = req.user?._id;

  // Update with the new image if uploaded
  if (req.file) {
    // Upload new imgURL
    updatedData.imgURL = `${req.file.fieldname}/${req.file.filename}`;

    // Check if the hospital has an existing image
    if (hospital.imgURL) {
      const filePath = path.resolve('public', 'uploads', hospital.imgURL);

      // Delete the existing image file
      if (fs.existsSync(filePath)) {
        fs.unlink(filePath, err => {
          if (err) errorlogger.error('Error deleting file:', err);
        });
      }
    }
  }

  const result = await HospitalService.updateHospital(id, updatedData);

  // update hospital name in service
  if (result) {
    const hospitalCodeToUpdate = result.code; // e.g., "HOSP001"
    const newHospitalName = result.name; // e.g., "New Hospital Name"

    try {
      await Service.updateMany(
        { 'priceVariant.code': hospitalCodeToUpdate },
        {
          $set: {
            'priceVariant.$[elem].hospital': newHospitalName,
          },
        },
        {
          arrayFilters: [{ 'elem.code': hospitalCodeToUpdate }],
        },
      );
    } catch (error) {
      errorlogger.error('Error updating hospital name:', error);
    }
  }

  sendResponse<IHospital>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Hospital updated successfully!',
    data: result,
  });
});

const deleteHospital = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const result = await HospitalService.deleteHospital(id);
  sendResponse<IHospital>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Hospital deleted successfully!',
    data: result,
  });
});

export const HospitalController = {
  createHospital,
  getAllHospitals,
  getSingleHospital,
  updateHospital,
  deleteHospital,
};
