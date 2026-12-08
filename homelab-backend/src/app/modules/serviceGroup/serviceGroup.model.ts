import { Schema, model } from 'mongoose';
import { IServiceGroup, ServiceGroupModel } from './serviceGroup.interface';
import { type, status } from './serviceGroup.constant';

const ServiceGroupSchema = new Schema<IServiceGroup, ServiceGroupModel>(
  {
    name: {
      type: String,
      trim: true,
      unique: true,
      required: true,
    },
    type: {
      type: String,
      default: 'service',
      enum: {
        values: type,
        message: 'Group for can not be `{VALUE}`',
      },
    },
    status: {
      type: String,
      default: 'active',
      enum: {
        values: status,
        message: 'Service group status can not be `{VALUE}`',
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

export const ServiceGroup = model<IServiceGroup, ServiceGroupModel>(
  'ServiceGroup',
  ServiceGroupSchema,
);
