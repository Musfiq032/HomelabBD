/* eslint-disable no-unused-vars */
import { Model, Types } from 'mongoose';

export type IUser = {
  _id: Types.ObjectId;
  phone: string;
  password: string;
  role:
    | 'patient'
    | 'admin'
    | 'super_admin'
    | 'account_admin'
    | 'rent_collector'
    | 'provider'
    | 'hospital'
    | 'report_processor'
    | 'general_user'
    | 'hr_admin';
  permission: string;
  area: string;
  name: string;
  DOB: Date;
  gender: 'male' | 'female' | 'other';
  address: string;
  email: string;
  status: 'active' | 'deactive';
  referredBy: string;
  createdBy: Types.ObjectId | IUser | null;
  updatedBy: Types.ObjectId | IUser | null;
};

export type UserModel = {
  isUserExist(
    phone: string,
  ): Promise<
    Pick<
      IUser,
      '_id' | 'phone' | 'email' | 'name' | 'password' | 'role' | 'status' | 'permission'
    >
  >;
  isPasswordMatched(
    givenPassword: string,
    savedPassword: string,
  ): Promise<boolean>;
} & Model<IUser>;
