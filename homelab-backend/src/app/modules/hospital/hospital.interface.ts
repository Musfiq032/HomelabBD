import { Model, Types } from 'mongoose';
import { IUser } from '../user/user.interface';

export type IHospital = {
  _id: Types.ObjectId;
  code: string;
  name: string;
  imgURL: string;
  address: string;
  status: 'active' | 'deactive';
  createdBy: Types.ObjectId | IUser;
  updatedBy: Types.ObjectId | IUser | null;
};

export type HospitalModel = Model<IHospital, Record<string, unknown>>;
