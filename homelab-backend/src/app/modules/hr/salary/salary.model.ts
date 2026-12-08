import { Schema, model } from 'mongoose';
import { SalaryModel, ISalary } from './salary.interface';
import { months, paymentStatus } from './salary.constant';

const SalarySchema = new Schema<ISalary, SalaryModel>(
  {
    salaryId: {
      type: String,
      unique: true, // Ensure salaryId is unique
    },
    employeeId: {
      type: String,
      required: true,
    },
    month: {
      type: String,
      enum: {
        values: months,
        message: 'Month can not be `{VALUE}`',
      },
      required: true,
    },
    year: {
      type: String,
      validate: {
        validator: (value: string) => /^\d{4}$/.test(value.toString()),
        message: 'Year must be a valid four-digit string.',
      },
      required: true,
    },
    salary: { type: Number, required: true },
    deduction: { type: Number, required: true },
    netSalary: { type: Number, required: true },
    paid: { type: Number, required: true },
    due: { type: Number, required: true },
    payments: { type: String },
    note: { type: String, trim: true },
    paymentStatus: {
      type: String,
      enum: {
        values: paymentStatus,
        message: 'Payment status can not be `{VALUE}`',
      },
      required: true,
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

// Add a compound unique index to prevent duplicate salaries
SalarySchema.index({ employeeId: 1, month: 1, year: 1 }, { unique: true });

// Pre-save hook to generate unique salaryId and also asign to the payments field
SalarySchema.pre<ISalary>('save', async function (next) {
  if (!this.salaryId) {
    const year = new Date().getFullYear().toString().slice(-2); // Get last two digits of the current year

    // Find the last salaryId for the current year
    const lastSalary = await model('Salary')
      .findOne({ salaryId: new RegExp(`^${year}`) }) // Match salaryId starting with the current year
      .sort({ salaryId: -1 })
      .exec();

    const lastId = lastSalary?.salaryId?.slice(2) || '000000'; // Extract the numeric part or start with 0
    const nextId = (parseInt(lastId, 10) + 1).toString().padStart(6, '0'); // Increment and pad with leading zeros

    this.salaryId = `${year}${nextId}`; // Combine year and sequence
    this.payments = `${year}${nextId}`; // Assign the same value to payments
  }
  next();
});

export const Salary = model<ISalary, SalaryModel>('Salary', SalarySchema);
