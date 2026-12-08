import { Model, Types } from 'mongoose';
import { IUser } from '../../user/user.interface';
import { ISalaryPayment } from '../salary-payment/salaryPayment.interface';

export type ISalary = {
  _id: Types.ObjectId;
  salaryId: string;
  employeeId: string;
  month:
    | 'january'
    | 'february'
    | 'march'
    | 'april'
    | 'may'
    | 'june'
    | 'july'
    | 'august'
    | 'september'
    | 'october'
    | 'november'
    | 'december';
  year: string;
  salary: number;
  deduction: number;
  netSalary: number;
  paid: number;
  due: number;
  payments: string | ISalaryPayment[];
  note: string;
  paymentStatus: 'paid' | 'partial-paid';
  createdBy: Types.ObjectId | IUser;
  updatedBy: Types.ObjectId | IUser | null;
};

export type SalaryModel = Model<ISalary, Record<string, unknown>>;
