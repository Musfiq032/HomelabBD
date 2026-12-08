import { Model, Types } from 'mongoose';
import { IUser } from '../user/user.interface';
import { IPayment } from '../payment/payment.interface';
import { IRefund } from '../refund/refund.interface';
import { IPackage } from '../package/package.interface';
import { IOrderItem } from '../orderItem/orderItem.interface';
import { IHospital } from '../hospital/hospital.interface';

export type IOrder = {
  _id: Types.ObjectId;
  rating: number;
  source: 'online' | 'on-call';
  ORDERID: string; //ORDER id auto generated
  HID: string; //Hospital id from seleted hospital
  type: 'regular' | 'package';
  hospital: Types.ObjectId | IHospital; //hospital id
  reportMode: 'hard-copy' | 'soft-copy' | 'both';
  reportDispatStatus: 'pending' | 'dispatched';
  package: Types.ObjectId | IPackage | null;
  patient: {
    name: string;
    age: {
      year: number;
      month: number;
      day: number;
    };
    gender: 'male' | 'female' | 'other';
    contactNo: string;
    email: string;
    thana: string;
    district: string;
    address: string;
  };
  subtotal: number;
  discountAmount: number;
  discountPercent: number;
  collectionCharge: number;
  materialCost: number;
  total: number;
  receivedAmount: number;
  due: number;
  orderItems: string | IOrderItem[];
  payments: string | IPayment[];
  refunds: string | IRefund[];
  paymentStatus:
    | 'paid'
    | 'unpaid'
    | 'partial-paid'
    | 'discount-paid'
    | 'canceled'
    | 'free';
  status:
    | 'pending'
    | 'confirmed'
    | 'assigned-provider'
    | 'sample-collected'
    | 'processing'
    | 'report-delivered'
    | 'complete'
    | 'canceled';
  commissionStatus: 'paid' | 'unpaid';
  hospitalBillStatus: 'paid' | 'unpaid';
  note: string;
  refundApprovedBy: Types.ObjectId | IUser | null;
  refundBy: Types.ObjectId | IUser | null;
  refundAmount: number;
  refundNote: string;
  sampleCollectionDate: Date;
  timeSlot:
    | '8am-10am'
    | '10am-12pm'
    | '12pm-2pm'
    | '2pm-4pm'
    | '4pm-6pm'
    | '6pm-8pm';
  coupon: string;
  referredBy: string; //doctor or hospital phone / id /name
  createdBy: Types.ObjectId | IUser;
  updatedBy: Types.ObjectId | IUser | null;
};

export type OrderModel = Model<IOrder, Record<string, unknown>>;
