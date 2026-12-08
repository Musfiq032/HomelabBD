import { Schema, model } from 'mongoose';
import { EmployeeModel, IEmployee } from './employee.interface';
import { gender, status } from './employee.constant';

const EmployeeSchema = new Schema<IEmployee, EmployeeModel>(
  {
    employeeId: {
      type: String,
      unique: true,
    },
    name: {
      type: String,
      trim: true,
      required: true,
    },
    gender: {
      type: String,
      enum: {
        values: gender,
        message: 'Gender can not be `{VALUE}`',
      },
      required: true,
    },
    email: {
      type: String,
      trim: true,
    },
    contactNo: {
      type: String,
      trim: true,
      unique: true,
      required: true,
    },
    address: {
      type: String,
      trim: true,
    },
    NID: {
      type: String,
      trim: true,
    },
    imgPath: {
      type: String,
      trim: true,
    },
    imgURL: {
      type: String,
      trim: true,
    },
    department: {
      type: String,
      trim: true,
      required: true,
    },
    designation: {
      type: String,
      trim: true,
      required: true,
    },
    dateOfJoining: {
      type: Date,
      trim: true,
      required: true,
    },
    baseSalary: {
      type: Number,
      required: true,
    },
    salary: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      default: 'active',
      enum: {
        values: status,
        message: 'Status can not be `{VALUE}`',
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

// Pre-save hook to generate unique employeeId
EmployeeSchema.pre<IEmployee>('save', async function (next) {
  if (!this.employeeId) {
    const now = new Date();
    const year = now.getFullYear().toString().slice(-2); // Get last two digits of the year
    const month = (now.getMonth() + 1).toString().padStart(2, '0'); // Get current month (1-based index), padded to two digits

    // Find the last employee ID for the current year and month
    const lastEmployee = await Employee.findOne({
      employeeId: new RegExp(`^${year}${month}`), // Match IDs starting with the current year and month
    })
      .sort({ employeeId: -1 }) // Sort in descending order to get the latest ID
      .exec();

    const lastId = lastEmployee?.employeeId?.slice(4) || '00000'; // Extract the numeric part or start with 00000
    const nextId = (parseInt(lastId, 10) + 1).toString().padStart(5, '0'); // Increment and pad with leading zeros

    this.employeeId = `${year}${month}${nextId}`; // Combine year, month, and sequence
  }
  next();
});

export const Employee = model<IEmployee, EmployeeModel>(
  'Employee',
  EmployeeSchema,
);
