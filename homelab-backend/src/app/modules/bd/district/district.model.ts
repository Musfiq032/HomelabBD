import { Schema, model } from 'mongoose';
import { IDistrict, DistrictModel } from './district.interface';

const DistrictSchema = new Schema<IDistrict, DistrictModel>(
  {
    id: {
      type: String,
      trim: true,
      unique: true,
    },
    division_id: {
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
DistrictSchema.pre('save', async function (next: any) {
  const result = await District.countDocuments();
  this.id = result + 1;
  next();
});

export const District = model<IDistrict, DistrictModel>(
  'District',
  DistrictSchema,
);
