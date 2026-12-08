import { z } from 'zod';
import { gender, status } from './employee.constant';

const createEmployeeZodSchema = z.object({
  body: z.object({
    name: z
      .string({
        required_error: 'Employee is required',
      })
      .trim()
      .min(3),
    gender: z.enum([...gender] as [string, ...string[]], {
      required_error: 'Gender is required',
    }),
    email: z.string().optional(),
    contactNo: z.string({
      required_error: 'Contact number is required',
    }),
    address: z.string().optional(),
    NID: z.string().optional(),
    imgPath: z.string().optional(),
    department: z.string({
      required_error: 'Department is required',
    }),
    designation: z.string({
      required_error: 'Designation is required',
    }),
    dateOfJoining: z.string({
      required_error: 'Date of joining is required',
    }),
    baseSalary: z
      .string({
        required_error: 'Basic salary is required',
      })
      .min(1),
    salary: z
      .string({
        required_error: 'Salary is required',
      })
      .min(1),
    status: z.enum([...status] as [string, ...string[]]).optional(),
  }),
});

const updateEmployeeZodSchema = z.object({
  body: z.object({
    name: z.string().trim().min(3).optional(),
    gender: z.enum([...gender] as [string, ...string[]]).optional(),
    email: z.string().optional(),
    contactNo: z.string().optional(),
    address: z.string().optional(),
    NID: z.string().optional(),
    imgPath: z.string().optional(),
    department: z.string().optional(),
    designation: z.string().optional(),
    dateOfJoining: z.string().optional(),
    baseSalary: z.string().min(1).optional(),
    salary: z.string().min(1).optional(),
    status: z.enum([...status] as [string, ...string[]]).optional(),
  }),
});

export const EmployeeValidation = {
  createEmployeeZodSchema,
  updateEmployeeZodSchema,
};
