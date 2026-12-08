import { Model, Types } from 'mongoose';
import { IUser } from '../../user/user.interface';

export type ISMSDraft = {
  _id: Types.ObjectId;
  message: string;
  status: 'active' | 'deactive';
  createdBy: Types.ObjectId | IUser;
  updatedBy: Types.ObjectId | IUser | null;
};

export type SMSDraftModel = Model<ISMSDraft, Record<string, unknown>>;
