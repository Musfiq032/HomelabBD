import { log } from 'winston';
import { Coupon } from './coupon.model';
import { Types } from 'mongoose';

export async function applyCoupon({
  code,
  userId,
  subtotal,
}: {
  code: string;
  userId: Types.ObjectId;
  subtotal: number;
}) {
  const coupon = await Coupon.findOne({ code: code });

  if (!coupon || !coupon.isActive) {
    throw new Error('Invalid or inactive coupon');
  }

  const now = new Date();
  if (coupon.validFrom && now < coupon.validFrom) {
    throw new Error('Invalid Coupon');
  }
  if (coupon.validTo && now > coupon.validTo) {
    throw new Error('Coupon has expired');
  }

  if (subtotal < coupon.minOrderAmount) {
    throw new Error(`Minimum order amount is ${coupon.minOrderAmount}`);
  }

  if (
    coupon.globalLimit &&
    coupon.usageLogs.length >= coupon.globalLimit.valueOf()
  ) {
    throw new Error('Coupon usage limit exceeded');
  }

  const userUsedCount = coupon.usageLogs.filter(
    log => log.user instanceof Types.ObjectId && log.user.equals(userId),
  ).length;

  if (userUsedCount >= coupon.userLimit.valueOf()) {
    throw new Error('You have already used this coupon');
  }

  if (
    coupon.targetUsers.length > 0 &&
    !coupon.targetUsers.some(u =>
      u instanceof Types.ObjectId ? u.equals(userId) : false,
    )
  ) {
    throw new Error('You are not eligible to use this coupon');
  }

  // Apply discount
  let discountAmount = 0;
  if (coupon.type === 'flat') {
    discountAmount = coupon.value;
  } else if (coupon.type === 'percent') {
    discountAmount = (subtotal * coupon.value) / 100;
    if (coupon.maxDiscount) {
      discountAmount = Math.min(discountAmount, coupon.maxDiscount);
    }
  }

  return {
    discountAmount,
    total: subtotal - discountAmount,
    couponId: coupon._id,
  };
}
