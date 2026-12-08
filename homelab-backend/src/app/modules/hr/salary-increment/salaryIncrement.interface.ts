import { Model, Types } from 'mongoose';
import { IUser } from '../../user/user.interface';

export type ISalaryIncrement = {
  _id: Types.ObjectId;
  employeeId: string;
  baseSalary: number;
  salary: number;
  reason: string;
  createdBy: Types.ObjectId | IUser;
  updatedBy: Types.ObjectId | IUser | null;
};

export type SalaryIncrementModel = Model<
  ISalaryIncrement,
  Record<string, unknown>
>;
