import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import queryFilters from '../../../shared/queryFilters';
import sendResponse from '../../../shared/sendResponse';
import { PackageService } from './package.service';
import { IPackage } from './package.interface';
import { Package } from './package.model';
import { deleteRequestFiles } from '../../../helpers/deleteRequestFiles';
import { errorlogger } from '../../../shared/logger';
import { Hospital } from '../hospital/hospital.model';
import { Service } from '../service/service.model';
import fs from 'fs';
import path from 'path';

const createPackage = catchAsync(async (req: Request, res: Response) => {
  const targetedData = await Package.findOne({
    name: req.body?.name,
  }).select('name');

  if (targetedData) {
    if (req.file) {
      deleteRequestFiles(req);
    }
    throw new Error('Package already exist!');
  }

  const {
    services, // Array of service ObjectIds
    hospital, // Hospital ObjectId
  } = req.body;

  if (!Array.isArray(services) || services.length === 0) {
    if (req.file) {
      deleteRequestFiles(req);
    }
    throw new Error('At least one service is required!');
  }

  // Step 1: Find the hospital by ObjectId and get its code
  const hospitalDoc = await Hospital.findById(hospital);
  if (!hospitalDoc) {
    if (req.file) {
      deleteRequestFiles(req);
    }
    throw new Error('Hospital not found');
  }
  const hospitalCode = hospitalDoc.code; // Assuming `code` field is part of the hospital model

  // Step 2: Get all services
  const serviceDocs = await Service.find({ _id: { $in: services } });

  if (serviceDocs.length !== services.length) {
    if (req.file) {
      deleteRequestFiles(req);
    }
    throw new Error('One or more services not found');
  }

  // Step 3: Loop through services and match hospitalCode with priceVariant.code
  for (const service of serviceDocs) {
    const matchedVariant = service.priceVariant.find(
      (pv: any) => pv.code === hospitalCode,
    );

    if (!matchedVariant) {
      if (req.file) {
        deleteRequestFiles(req);
      }
      throw new Error(
        `Service "${service.name}" has no price for "${hospitalDoc?.name}"`,
      );
    }
  }

  const payload = req.body;

  payload.createdBy = req?.user?._id;

  if (req.file) {
    payload.imgURL = `${req?.file?.fieldname}/${req?.file?.filename}`;
  }

  const result = await PackageService.createPackage(payload);

  sendResponse<IPackage>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Package create successfully!',
    data: result,
  });
});

const getAllPackages = catchAsync(async (req: Request, res: Response) => {
  const filters = queryFilters(
    req.query as Record<string, string | undefined>,
    req,
  );
  const result = await PackageService.getAllPackages(
    filters.filters,
    filters.queries,
  );
  sendResponse<IPackage[]>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Package retrieved successfully!',
    meta: result.meta,
    data: result.data,
  });
});

const getSinglePackage = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await PackageService.getSinglePackage(id);

  sendResponse<IPackage>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Package retrieved successfully!',
    data: result,
  });
});

const updatePackage = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  // Find the targeted package
  const targetedPackage = await Package.findOne({ _id: id }).select(
    'name _id imgURL hospital',
  );

  if (!targetedPackage) {
    if (req.file) {
      deleteRequestFiles(req);
    }
    throw new Error('No package found!');
  }

  // Check if the package name already exists
  const existingPackage = await Package.findOne({
    name: req.body?.name,
  }).select('name');
  if (existingPackage && existingPackage._id.toString() !== id) {
    if (req.file) {
      deleteRequestFiles(req);
    }
    throw new Error('Package name already exists!');
  }

  // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
  const { createdBy, ...updatedData } = req.body;
  updatedData.updatedBy = req.user?._id;

  // If hospital is being updated, validate it exists
  let hospitalDoc = null;
  let hospitalCode = '';

  if (updatedData.hospital) {
    hospitalDoc = await Hospital.findById(updatedData.hospital);
    if (!hospitalDoc) {
      if (req.file) {
        deleteRequestFiles(req);
      }
      throw new Error('Hospital not found');
    }
    hospitalCode = hospitalDoc.code;
  } else {
    // Fallback to existing hospital if not updated
    hospitalDoc = await Hospital.findById(targetedPackage.hospital);
    if (!hospitalDoc) {
      if (req.file) {
        deleteRequestFiles(req);
      }
      throw new Error('Hospital (from existing package) not found');
    }
    hospitalCode = hospitalDoc.code;
  }

  // If services are being updated, validate each
  if (updatedData.services && updatedData.services.length > 0) {
    const serviceDocs = await Service.find({
      _id: { $in: updatedData.services },
    });

    if (serviceDocs.length !== updatedData.services.length) {
      if (req.file) {
        deleteRequestFiles(req);
      }
      throw new Error('One or more services not found');
    }

    for (const service of serviceDocs) {
      const matchedVariant = service.priceVariant.find(
        (pv: any) => pv.code === hospitalCode,
      );
      if (!matchedVariant) {
        if (req.file) {
          deleteRequestFiles(req);
        }
        throw new Error(
          `Service "${service.name}" has no price for hospital "${hospitalDoc.name}"`,
        );
      }
    }
  }

  // Update with the new image if uploaded
  if (req.file) {
    // Upload new imgURL
    updatedData.imgURL = `${req.file.fieldname}/${req.file.filename}`;

    // Check if the data has an existing image
    if (targetedPackage.imgURL) {
      const filePath = path.resolve(
        'public',
        'uploads',
        targetedPackage.imgURL,
      );

      // Delete the existing image file
      if (fs.existsSync(filePath)) {
        fs.unlink(filePath, err => {
          if (err) errorlogger.error('Error deleting file:', err);
        });
      }
    }
  }

  const result = await PackageService.updatePackage(id, updatedData);

  sendResponse<IPackage>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Package updated successfully!',
    data: result,
  });
});

const deletePackage = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const result = await PackageService.deletePackage(id);
  sendResponse<IPackage>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Package deleted successfully!',
    data: result,
  });
});

export const PackageController = {
  createPackage,
  getAllPackages,
  getSinglePackage,
  updatePackage,
  deletePackage,
};
