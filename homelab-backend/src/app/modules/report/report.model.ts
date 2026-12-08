import { Schema, model } from 'mongoose';
import { IReport, ReportModel } from './report.interface';

const ReportSchema = new Schema<IReport, ReportModel>(
  {
    ORDERID: {
      type: String,
    },
    services: {
      type: [Schema.Types.ObjectId],
    },
    reportURL: {
      type: String,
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

export const Report = model<IReport, ReportModel>('Report', ReportSchema);
