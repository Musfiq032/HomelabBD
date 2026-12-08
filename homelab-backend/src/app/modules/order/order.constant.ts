export const orderSearchableFields = [
  'ORDERID',
  'HID',
  'patient.name',
  'patient.contactNo',
];
export const orderType = ['regular', 'package'];
export const commissionStatus = ['paid', 'unpaid'];
export const hospitalBillStatus = ['paid', 'unpaid'];
export const reportDispatStatus = ['pending', 'dispatched'];
export const paymentMethod = [
  'cash',
  'card',
  'bkash',
  'rocket',
  'mobile-banking',
];

export const paymentStatus = [
  'paid',
  'unpaid',
  'partial-paid',
  'discount-paid',
  'canceled',
  'free',
];

export const refundMethod = [
  'cash',
  'card',
  'bkash',
  'rocket',
  'mobile-banking',
];

export const status = [
  'pending',
  'confirmed',
  'assigned-provider',
  'sample-collected',
  'processing',
  'report-delivered',
  'complete',
  'canceled',
];

export const reportMode = ['hard-copy', 'soft-copy', 'both'];
export const source = ['online', 'on-call'];
