import { Schema, model } from 'mongoose';
import { IRating, RatingModel } from './rating.interface';
import { status } from './rating.constant';

const RatingSchema = new Schema<IRating, RatingModel>(
  {
    ORDERID: {
      type: String,
      unique: true,
      required: true,
    },
    service: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Service',
        required: true,
      },
    ],
    message: {
      type: String,
      trim: true,
      required: true,
    },
    rating: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      default: 'active',
      enum: {
        values: status,
        message: 'Rating status can not be `{VALUE}`',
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

export const Rating = model<IRating, RatingModel>('Rating', RatingSchema);
