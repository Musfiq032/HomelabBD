import { Schema, model } from 'mongoose';
import { DesignationModel, IDesignation } from './designation.interface';
import { status } from './designation.constant';

const DesignationSchema = new Schema<IDesignation, DesignationModel>(
  {
    name: {
      type: String,
      trim: true,
      unique: true,
      required: true,
    },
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

export const Designation = model<IDesignation, DesignationModel>(
  'Designation',
  DesignationSchema,
);
