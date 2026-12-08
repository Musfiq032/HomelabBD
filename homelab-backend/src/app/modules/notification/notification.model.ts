import { Schema, model } from 'mongoose';
import { INotification, NotificationModel } from './notification.interface';
import { accessType, readStatus } from './notification.constant';

const NotificationSchema = new Schema<INotification, NotificationModel>(
  {
    message: {
      type: String,
      required: true,
    },
    link: {
      type: String,
    },
    readStatus: {
      type: String,
      default: 'unread',
      enum: {
        values: readStatus,
        message: 'Read Status can not be `{VALUE}`',
      },
    },
    accessType: {
      type: String,
      default: 'user',
      enum: {
        values: accessType,
        message: 'Access type can not be `{VALUE}`',
      },
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    // Add a createdAt field explicitly for TTL (though timestamps: true already adds it)
    createdAt: {
      type: Date,
      default: Date.now,
      expires: 60 * 60 * 24 * 30, // 30 days in seconds (60*60*24*30)
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
    },
  },
);

export const Notification = model<INotification, NotificationModel>(
  'Notification',
  NotificationSchema,
);
