import { Model, Types } from 'mongoose';
import { IUser } from '../../user/user.interface';

export type IEmployee = {
  _id: Types.ObjectId;
  employeeId: string;
  name: string;
  gender: 'male' | 'female' | 'other';
  email: string;
  contactNo: string;
  address: string;
  NID: string;
  imgPath: string;
  imgURL: string;
  department: string;
  designation: string;
  dateOfJoining: Date;
  baseSalary: number;
  salary: number;
  status: 'active' | 'deactive';
  createdBy: Types.ObjectId | IUser;
  updatedBy: Types.ObjectId | IUser | null;
};

export type EmployeeModel = Model<IEmployee, Record<string, unknown>>;
