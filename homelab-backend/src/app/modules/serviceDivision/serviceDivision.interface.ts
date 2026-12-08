import { Model, Types } from 'mongoose';
import { IUser } from '../user/user.interface';

export type IServiceDivision = {
  _id: Types.ObjectId;
  name: string;
  status: 'active' | 'deactive';
  createdBy: Types.ObjectId | IUser;
  updatedBy: Types.ObjectId | IUser | null;
};

export type ServiceDivisionModel = Model<
  IServiceDivision,
  Record<string, unknown>
>;
