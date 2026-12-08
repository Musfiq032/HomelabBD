import { Schema, model } from 'mongoose';
import { IDivision, DivisionModel } from './division.interface';

const DivisionSchema = new Schema<IDivision, DivisionModel>(
  {
    id: {
      type: String,
      trim: true,
      unique: true,
    },
    name: {
      type: String,
      trim: true,
      unique: true,
    },
    bn_name: {
      type: String,
      trim: true,
    },
    lat: {
      type: String,
      trim: true,
    },
    long: {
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
DivisionSchema.pre('save', async function (next: any) {
  const result = await Division.countDocuments();
  this.id = result + 1;
  next();
});

export const Division = model<IDivision, DivisionModel>(
  'Division',
  DivisionSchema,
);
