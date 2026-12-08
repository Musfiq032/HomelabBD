import { Schema, model } from 'mongoose';
import { ICoupon, CouponModel } from './coupon.interface';

const CouponSchema = new Schema<ICoupon, CouponModel>(
  {
    code: { type: String, required: true, unique: true, trim: true },
    description: { type: String },
    type: {
      type: String,
      enum: ['flat', 'percent'],
      required: true,
    },
    value: { type: Number, required: true },
    maxDiscount: { type: Number }, // For percent type
    minOrderAmount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    validFrom: { type: Date },
    validTo: { type: Date },
    globalLimit: { type: Number, default: 0 }, // 0 = unlimited
    userLimit: { type: Number, default: 1 }, // how many times a user can use this
    targetUsers: [{ type: Schema.Types.ObjectId, ref: 'User' }], // empty = all users
    usageLogs: [
      {
        user: { type: Schema.Types.ObjectId, ref: 'User' },
        usedAt: { type: Date, default: Date.now },
      },
    ],
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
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

export const Coupon = model<ICoupon, CouponModel>('Coupon', CouponSchema);
