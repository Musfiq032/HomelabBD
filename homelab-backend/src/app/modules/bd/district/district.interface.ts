import { Model, Types } from 'mongoose';
import { IUser } from '../../user/user.interface';

export type IDistrict = {
  _id: Types.ObjectId;
  id: string;
  division_id: string;
  name: string;
  bn_name: string;
  lat: string;
  long: string;
  createdBy: Types.ObjectId | IUser;
  updatedBy: Types.ObjectId | IUser | null;
};

export type DistrictModel = Model<IDistrict, Record<string, unknown>>;
