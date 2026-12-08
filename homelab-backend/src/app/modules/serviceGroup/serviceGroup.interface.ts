import { Model, Types } from 'mongoose';
import { IUser } from '../user/user.interface';

export type IServiceGroup = {
  _id: Types.ObjectId;
  name: string;
  groupFor: string;
  type: 'service' | 'package';
  status: 'active' | 'deactive';
  createdBy: Types.ObjectId | IUser;
  updatedBy: Types.ObjectId | IUser | null;
};

export type ServiceGroupModel = Model<IServiceGroup, Record<string, unknown>>;
