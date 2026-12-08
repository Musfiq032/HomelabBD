import { Schema, model } from 'mongoose';
import {
  IReportDispatch,
  ReportDispatchModel,
} from './reportDispatch.interface';

const ReportDispatchSchema = new Schema<
  IReportDispatch,
  ReportDispatchModel
>(
  {
    ORDERID: { type: String, required: true },
    deliveryMethod: { type: String, trim: true, required: true },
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

export const ReportDispatch = model<IReportDispatch, ReportDispatchModel>(
  'ReportDispatch',
  ReportDispatchSchema,
);
