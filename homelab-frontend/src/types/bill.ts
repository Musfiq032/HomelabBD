import { IService } from "./service";
import { IUser } from "./uesr";

export type IBill = {
  _id?: string;
  BILLID?: string;
  patient?: string;
  subtotal?: number;
  discountAmount?: number;
  discountPercent?: number;
  total?: number;
  receivedAmount: number;
  due: number;
  billItems: string;
  payments: string;
  paymentStatus: string;
  reDiscountApprovedBy?: string | IUser | null;
  refundApprovedBy?: string | IUser | null;
  refundBy?: string | IUser | null;
  refundNote?: string;
  hospital?: string | null;
  createdBy?: string | IUser;
  updatedBy?: string | IUser | null;
};

export type IBillItem = {
  _id?: string;
  BILLID?: string;
  PID?: string;
  serviceName: string;
  service?: string | IService;
  serviceDeliveryRoom: string;
  price?: number;
  quantity: number;
  subtotal?: number;
  discountAmount?: number;
  discountPercent?: number;
  total?: number;
  receivedAmount: number;
  due: number;
  paymentStatus: string;
  createdBy?: string | IUser;
  updatedBy?: string | IUser | null;
};
