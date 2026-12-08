import { Schema, model } from 'mongoose';
import { ISMSDraft, SMSDraftModel } from './sms-draft.interface';
import { status } from './sms-draft.constant';

const SMSDraftSchema = new Schema<ISMSDraft, SMSDraftModel>(
  {
    message: {
      type: String,
      trim: true,
      required: true,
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

export const SMSDraft = model<ISMSDraft, SMSDraftModel>(
  'SMSDraft',
  SMSDraftSchema,
);
