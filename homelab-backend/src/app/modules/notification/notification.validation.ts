import { z } from 'zod';
import { accessType, readStatus } from './notification.constant';

const createNotificationZodSchema = z.object({
  body: z.object({
    message: z
      .string({
        required_error: 'Notification message is required',
      })
      .trim()
      .min(3),
    link: z.string().trim().optional(),
    accessType: z.enum([...accessType] as [string, ...string[]]),
  }),
});

const updateNotificationZodSchema = z.object({
  body: z.object({
    message: z.string().trim().optional(),
    link: z.string().trim().optional(),
    readStatus: z.enum([...readStatus] as [string, ...string[]]).optional(),
  }),
});

export const NotificationValidation = {
  createNotificationZodSchema,
  updateNotificationZodSchema,
};
