import { Schema, model } from 'mongoose';
import { BonusListModel, IBonusList } from './bonusList.interface';
import { bonusType, status } from './bonusList.constant';

const BonusListSchema = new Schema<IBonusList, BonusListModel>(
  {
    name: {
      type: String,
      trim: true,
      unique: true,
      required: true,
    },
    amount: {
      type: Number,
      default: 0,
    },
    type: {
      type: String,
      default: 'custom',
      enum: {
        values: bonusType,
        message: 'Bonus type can not be `{VALUE}`',
      },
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

export const BonusList = model<IBonusList, BonusListModel>(
  'BonusList',
  BonusListSchema,
);
