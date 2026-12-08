import { Schema, model } from 'mongoose';
import { IPackage, PackageModel } from './package.interface';
import { status } from './package.constant';

const PackageSchema = new Schema<IPackage, PackageModel>(
  {
    bookCount: {
      type: Number,
      default: 0,
    },
    serviceGroup: {
      type: Schema.Types.ObjectId,
      ref: 'ServiceGroup',
      required: true,
    }, // package category
    name: {
      type: String,
      trim: true,
      unique: true,
      required: true,
    },
    slug: {
      type: String,
      trim: true,
      required: true,
    },
    imgURL: {
      type: String,
      trim: true,
    },
    services: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Service',
        required: true,
      },
    ],
    description: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      default: 'active',
      enum: {
        values: status,
        message: 'Status can not be `{VALUE}`',
      },
    },
    hospital: {
      type: Schema.Types.ObjectId,
      ref: 'Hospital',
      required: true,
    },
    discountPercentage: {
      type: Number,
      required: true,
      default: 0,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
    },
  },
);

export const Package = model<IPackage, PackageModel>('Package', PackageSchema);
