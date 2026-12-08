import { Schema, model } from 'mongoose';
import {
  ICommissionReceived,
  CommissionReceivedModel,
} from './commissionReceived.interface';

const CommissionReceivedSchema = new Schema<
  ICommissionReceived,
  CommissionReceivedModel
>(
  {
    hospital: {
      type: Schema.Types.ObjectId,
      ref: 'Hospital',
      required: true,
    },
    ORDERID: { type: String, required: true },
    amount: { type: Number, required: true },
    note: { type: String },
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

export const CommissionReceived = model<ICommissionReceived, CommissionReceivedModel>(
  'CommissionReceived',
  CommissionReceivedSchema,
);
