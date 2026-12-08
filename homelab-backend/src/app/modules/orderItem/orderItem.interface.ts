import { Model, Types } from 'mongoose';
import { IUser } from '../user/user.interface';
import { IService } from '../service/service.interface';

export type IOrderItem = {
  _id?: Types.ObjectId;
  ORDERID: string;
  service: Types.ObjectId | IService;
  price: number;
  status:
    | 'pending'
    | 'confirmed'
    | 'assigned-provider'
    | 'sample-collected'
    | 'processing'
    | 'report-delivered'
    | 'complete'
    | 'canceled';
  reportStatus: 'ready' | 'not-ready' | 'canceled';
  createdBy: Types.ObjectId | IUser;
  updatedBy: Types.ObjectId | IUser | null;
};

export type OrderItemModel = Model<IOrderItem, Record<string, unknown>>;
