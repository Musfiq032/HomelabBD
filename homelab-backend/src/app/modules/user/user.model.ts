import bcrypt from 'bcrypt';
import { Schema, model } from 'mongoose';
import config from '../../../config';
import { gender, role, status } from './user.constant';
import { IUser, UserModel } from './user.interface';

const userSchema = new Schema<IUser, UserModel>(
  {
    phone: {
      type: String,
      trim: true,
      required: true,
    },
    password: {
      type: String,
      trim: true,
      required: true,
      select: 0,
    },
    role: {
      type: String,
      default: 'patient',
      enum: {
        values: role,
        message: 'User role can not be `{VALUE}`',
      },
    },
    permission: [String],
    area: [String],
    name: {
      type: String,
      trim: true,
      required: true,
    },
    DOB: {
      type: Date,
    },
    gender: {
      type: String,
      enum: {
        values: gender,
        message: 'Gender can not be `{VALUE}`',
      },
    },
    email: {
      type: String,
      trim: true,
    },
    address: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      default: 'active',
      enum: {
        values: status,
        message: 'User status can not be `{VALUE}`',
      },
      required: true,
    },
    referredBy: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
    },
  },
);

userSchema.statics.isUserExist = async function (
  phone: string,
): Promise<IUser | null> {
  return await User.findOne(
    { phone },
    {
      name: 1,
      phone: 1,
      password: 1,
      role: 1,
      status: 1,
      permission: 1,
    },
  );
};

userSchema.statics.isPasswordMatched = async function (
  givenPassword: string,
  savedPassword: string,
): Promise<boolean> {
  return await bcrypt.compare(givenPassword, savedPassword);
};

// User.create() / user.save()

// eslint-disable-next-line @typescript-eslint/no-explicit-any
userSchema.pre('save', async function (next: any) {
  // hashing user password
  this.password = await bcrypt.hash(
    this.password,
    Number(config.bycrypt_salt_rounds),
  );

  next();
});

// Create an index for phone field
userSchema.index({ phone: 1 }, { unique: true });

export const User = model<IUser, UserModel>('User', userSchema);
