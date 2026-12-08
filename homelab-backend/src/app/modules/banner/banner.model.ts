import { Schema, model } from 'mongoose';
import { IBanner, BannerModel } from './banner.interface';
import { status } from './banner.constant';

const BannerSchema = new Schema<IBanner, BannerModel>(
  {
    title: {
      type: String,
      trim: true,
      unique: true,
      required: true,
    },
    description: {
      type: String,
      trim: true,
    },
    imgURL: {
      type: String,
      trim: true,
    },
    link: {
      type: String,
      trim: true,
    },
    target: {
      type: String,
      enum: ['_blank', '_self'],
      default: '_self',
    },
    status: {
      type: String,
      default: 'active',
      enum: {
        values: status,
        message: 'Status can not be `{VALUE}`',
      },
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
    },
  },
);

export const Banner = model<IBanner, BannerModel>('Banner', BannerSchema);
