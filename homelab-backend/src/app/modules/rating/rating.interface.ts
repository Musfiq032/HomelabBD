import { Model, Types } from 'mongoose';
import { IUser } from '../user/user.interface';
import { IService } from '../service/service.interface';

export type IRating = {
  _id: Types.ObjectId;
  ORDERID: string;
  service: Types.ObjectId[] | IService[] | any[];
  message: string;
  rating: number;
  status: 'active' | 'deactive';
  createdBy: Types.ObjectId | IUser;
  updatedBy: Types.ObjectId | IUser | null;
};

export type RatingModel = Model<IRating, Record<string, unknown>>;
