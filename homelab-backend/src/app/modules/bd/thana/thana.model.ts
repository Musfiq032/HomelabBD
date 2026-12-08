import { Schema, model } from 'mongoose';
import { IThana, ThanaModel } from './thana.interface';

const ThanaSchema = new Schema<IThana, ThanaModel>(
  {
    id: {
      type: String,
      trim: true,
      unique: true,
    },
    district_id: {
      type: String,
      trim: true,
    },
    name: {
      type: String,
      trim: true,
    },
    bn_name: {
      type: String,
      trim: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  },
);

// Custom function for generating auto-incremental IDs
// eslint-disable-next-line @typescript-eslint/no-explicit-any
ThanaSchema.pre('save', async function (next: any) {
  const result = await Thana.countDocuments();
  this.id = result + 1;
  next();
});

export const Thana = model<IThana, ThanaModel>('Thana', ThanaSchema);
