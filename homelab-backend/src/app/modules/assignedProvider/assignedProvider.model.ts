import { Schema, model } from 'mongoose';
import {
  IAssignedProvider,
  AssignedProviderModel,
} from './assignedProvider.interface';
import { paymentStatus, status, timeSlot } from './assignedProvider.constant';

const AssignedProviderSchema = new Schema<
  IAssignedProvider,
  AssignedProviderModel
>(
  {
    provider: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    ORDERID: { type: String, required: true },
    scheduledDate: { type: Date, required: true },
    timeSlot: {
      type: String,
      enum: {
        values: timeSlot,
        message: 'Time slot can not be `{VALUE}`',
      },
      required: true,
    },
    completedAt: { type: Date },
    cancellationReason: { type: String },
    status: {
      type: String,
      default: 'pending',
      enum: {
        values: status,
        message: 'Status can not be `{VALUE}`',
      },
    },
    canceledBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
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
    // payment related data
    paymentStatus: {
      type: String,
      default: 'unpaid',
      enum: {
        values: paymentStatus,
        message: 'payment status can not be `{VALUE}`',
      },
    },
    amount: {type: Number, default: 0},
    paidAt: {type: Date},
    paidBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
    },
  },
);

export const AssignedProvider = model<IAssignedProvider, AssignedProviderModel>(
  'AssignedProvider',
  AssignedProviderSchema,
);
