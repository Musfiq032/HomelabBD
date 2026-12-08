import { Schema, model } from 'mongoose';
import {
  commissionStatus,
  hospitalBillStatus,
  orderType,
  paymentStatus,
  reportDispatStatus,
  reportMode,
  source,
  status,
} from './order.constant';
import { IOrder, OrderModel } from './order.interface';
import { gender } from '../user/user.constant';
import { timeSlot } from '../assignedProvider/assignedProvider.constant';

const OrderSchema = new Schema<IOrder, OrderModel>(
  {
    rating: { type: Number, default: 0 },
    source: {
      type: String,
      default: 'online',
      enum: {
        values: source,
        message: 'Order source can not be `{VALUE}`',
      },
    },
    ORDERID: { type: String, unique: true, required: true },
    HID: { type: String },
    type: {
      type: String,
      default: 'regular',
      enum: {
        values: orderType,
        message: 'Order type can not be `{VALUE}`',
      },
    },
    reportMode: {
      type: String,
      default: 'both',
      enum: {
        values: reportMode,
        message: 'Order type can not be `{VALUE}`',
      },
    },
    hospital: { type: Schema.Types.ObjectId, ref: 'Hospital' },
    package: { type: Schema.Types.ObjectId, ref: 'Package' },
    patient: {
      name: { type: String, trim: true, required: true },
      age: {
        year: { type: Number, default: 0 },
        month: { type: Number, default: 0 },
        day: { type: Number, default: 0 },
      },
      gender: {
        type: String,
        enum: {
          values: gender,
          message: 'Gender can not be `{VALUE}`',
        },
      },
      contactNo: { type: String, trim: true, required: true },
      email: { type: String, trim: true },
      thana: { type: String, trim: true },
      district: { type: String, trim: true },
      address: { type: String, trim: true, required: true },
    },
    subtotal: { type: Number, required: true },
    discountAmount: { type: Number, required: true, default: 0 },
    discountPercent: { type: Number, required: true, default: 0 },
    collectionCharge: { type: Number, required: true, default: 0 },
    materialCost: { type: Number, required: true, default: 0 },
    total: { type: Number, required: true },
    receivedAmount: { type: Number, required: true, default: 0 },
    due: { type: Number, default: 0 },
    orderItems: { type: String, required: true },
    payments: { type: String, required: true },
    refunds: { type: String, required: true },
    reportDispatStatus: {
      type: String,
      enum: {
        values: reportDispatStatus,
        message: 'Report dispated status can not be `{VALUE}`',
      },
      default: 'pending',
    },
    commissionStatus: {
      type: String,
      enum: {
        values: commissionStatus,
        message: 'Commission status can not be `{VALUE}`',
      },
      default: 'unpaid',
    },
    hospitalBillStatus: {
      type: String,
      enum: {
        values: hospitalBillStatus,
        message: 'Hospital bill status can not be `{VALUE}`',
      },
      default: 'unpaid',
    },
    paymentStatus: {
      type: String,
      enum: {
        values: paymentStatus,
        message: 'Payment status can not be `{VALUE}`',
      },
      required: true,
    },
    status: {
      type: String,
      default: 'pending',
      enum: {
        values: status,
        message: 'Order status can not be `{VALUE}`',
      },
    },
    note: { type: String },
    refundApprovedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    refundBy: { type: Schema.Types.ObjectId, ref: 'User' },
    refundAmount: { type: Number, default: 0 },
    refundNote: { type: String },
    sampleCollectionDate: { type: Date },
    timeSlot: {
      type: String,
      enum: {
        values: timeSlot,
        message: 'Time slot can not be `{VALUE}`',
      },
    },
    referredBy: { type: String }, //user phone number/name/others
    coupon: { type: String },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
    },
  },
);

export const Order = model<IOrder, OrderModel>('Order', OrderSchema);
