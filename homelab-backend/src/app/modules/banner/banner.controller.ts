import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import queryFilters from '../../../shared/queryFilters';
import sendResponse from '../../../shared/sendResponse';
import { BannerService } from './banner.service';
import { IBanner } from './banner.interface';
import { Banner } from './banner.model';
import { errorlogger } from '../../../shared/logger';
import { deleteRequestFiles } from '../../../helpers/deleteRequestFiles';
import fs from 'fs';
import path from 'path';

const createBanner = catchAsync(async (req: Request, res: Response) => {
  const targetedData = await Banner.findOne({
    title: req.body?.title,
  }).select('title');

  if (targetedData) {
    if (req.file) {
      deleteRequestFiles(req);
    }
    throw new Error('Banner title already exist!');
  }

  const payload = req.body;

  payload.createdBy = req?.user?._id;

  if (!req.file) {
    throw new Error('Banner image is required');
  }

  if (req.file) {
    payload.imgURL = `${req?.file?.fieldname}/${req?.file?.filename}`;
  }

  const result = await BannerService.createBanner(payload);

  sendResponse<IBanner>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Banner create successfully!',
    data: result,
  });
});

const getAllBanners = catchAsync(async (req: Request, res: Response) => {
  const filters = queryFilters(
    req.query as Record<string, string | undefined>,
    req,
  );
  const result = await BannerService.getAllBanners(
    filters.filters,
    filters.queries,
  );
  sendResponse<IBanner[]>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Banner retrieved successfully!',
    meta: result.meta,
    data: result.data,
  });
});

const getSingleBanner = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await BannerService.getSingleBanner(id);

  sendResponse<IBanner>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Banner retrieved successfully!',
    data: result,
  });
});

const updateBanner = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  // Find the targeted Banner
  const targetedData = await Banner.findOne({ _id: id }).select(
    'title _id imgURL',
  );

  if (!targetedData) {
    if (req.file) {
      deleteRequestFiles(req);
    }
    throw new Error('No Banner found!');
  }

  // Check if the Banner title already exists
  const existingBanner = await Banner.findOne({
    title: req.body?.title,
  }).select('title');
  if (existingBanner && existingBanner._id.toString() !== id) {
    if (req.file) {
      deleteRequestFiles(req);
    }
    throw new Error('Banner title already exists!');
  }

  // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
  const { createdBy, ...updatedData } = req.body;
  updatedData.updatedBy = req.user?._id;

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

  const result = await BannerService.updateBanner(id, updatedData);

  sendResponse<IBanner>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Banner updated successfully!',
    data: result,
  });
});

const deleteBanner = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const result = await BannerService.deleteBanner(id);
  sendResponse<IBanner>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Banner deleted successfully!',
    data: result,
  });
});

export const BannerController = {
  createBanner,
  getAllBanners,
  getSingleBanner,
  updateBanner,
  deleteBanner,
};
