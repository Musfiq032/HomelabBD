import { Model, Types } from 'mongoose';
import { IUser } from '../../user/user.interface';

export type IThana = {
  _id: Types.ObjectId;
  id: string;
  district_id: string;
  name: string;
  bn_name: string;
  createdBy: Types.ObjectId | IUser;
  updatedBy: Types.ObjectId | IUser | null;
};

export type ThanaModel = Model<IThana, Record<string, unknown>>;
