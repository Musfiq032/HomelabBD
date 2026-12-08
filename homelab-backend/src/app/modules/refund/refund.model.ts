import { Schema, model } from 'mongoose';
import { IRefund, RefundModel } from './refund.interface';
import { refundMethod } from './refund.constant';

const RefundSchema = new Schema<IRefund, RefundModel>(
  {
    ORDERID: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    refundMethod: {
      type: String,
      enum: {
        values: refundMethod,
        message: 'Refund method can not be `{VALUE}`',
      },
      required: true,
    },
    note: {
      type: String,
      trim: true,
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

export const Refund = model<IRefund, RefundModel>('Refund', RefundSchema);
