import { Schema, model } from 'mongoose';
import { ISMS, SMSModel } from './sms.interface';

const SMSSchema = new Schema<ISMS, SMSModel>(
  {
    numbers: {
      type: String,
      trim: true,
      required: true,
    },
    message: {
      type: String,
      trim: true,
      required: true,
    },
    totalNumbers: {
      type: Number,
      required: true,
    },
    smsCount: {
      type: Number,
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

export const SMS = model<ISMS, SMSModel>('SMS', SMSSchema);
