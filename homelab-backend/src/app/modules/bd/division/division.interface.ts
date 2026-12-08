import { Model, Types } from 'mongoose';
import { IUser } from '../../user/user.interface';

export type IDivision = {
  _id: Types.ObjectId;
  id: string;
  name: string;
  bn_name: string;
  lat: string;
  long: string;
  createdBy: Types.ObjectId | IUser;
  updatedBy: Types.ObjectId | IUser | null;
};

export type DivisionModel = Model<IDivision, Record<string, unknown>>;
