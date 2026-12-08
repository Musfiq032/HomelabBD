import { Schema, model } from 'mongoose';
import { IOrderItem, OrderItemModel } from './orderItem.interface';
import { reportStatus, status } from './orderItem.constant';

const OrderItemSchema = new Schema<IOrderItem, OrderItemModel>(
  {
    ORDERID: {
      type: String,
      required: true,
    },
    service: {
      type: Schema.Types.ObjectId,
      ref: 'Service',
      required: true,
    },
    price: { type: Number, required: true },   
    status: {
      type: String,
      enum: {
        values: status,
        message: 'Order status can not be `{VALUE}`',
      },
      required: true,
    },
    reportStatus: {
      type: String,
      default: 'not-ready',
      enum: {
        values: reportStatus,
        message: 'Report status can not be `{VALUE}`',
      },
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
    },
  },
);

export const OrderItem = model<IOrderItem, OrderItemModel>(
  'OrderItem',
  OrderItemSchema,
);
