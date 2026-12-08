import httpStatus from 'http-status';
import { IEmployee } from './employee.interface';
import { Employee } from './employee.model';
import { IFilters, IQueries } from '../../../../interfaces/queryFilters';
import { IGenericResponse } from '../../../../interfaces/common';
import searcher from '../../../../shared/searcher';
import { employeeSearchableFields } from './employee.constant';
import ApiError from '../../../../errors/ApiError';
// import fs from 'fs';
// import path from 'path';
import { deleteFromCloudinary } from '../../../../helpers/uploader';

const createEmployee = async (payload: IEmployee): Promise<IEmployee> => {
  const result = await Employee.create(payload);
  return result;
};

const getAllEmployees = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IEmployee[]>> => {
  const conditions = searcher(filters, employeeSearchableFields);

  const { limit = 0, skip, fields, sort } = queries;

  const resultQuery = Employee.find(conditions)
    .skip(skip as number)
    .select(fields as string)
    .sort(sort)
    .limit(limit as number)
    .lean();

  const [result, total] = await Promise.all([
    resultQuery.exec(),
    Employee.countDocuments(conditions),
  ]);

  const page = Math.ceil(total / limit);

  return {
    meta: {
      page,
      limit,
      total,
    },
    data: result,
  };
};

const getSingleEmployee = async (id: string): Promise<IEmployee | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await Employee.findOne({ employeeId: id })
    .populate('createdBy', 'email name role')
    .populate('updatedBy', 'email name role');

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Employee Not found');
  }

  return result;
};

const updateEmployee = async (
  id: string,
  payload: Partial<IEmployee>,
): Promise<IEmployee | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await Employee.findOne({ employeeId: id });

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Employee Not found');
  }

  const result = await Employee.findOneAndUpdate({ employeeId: id }, payload, {
    new: true,
  });

  return result;
};

const deleteEmployee = async (id: string): Promise<IEmployee | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Employee id is invalid');
  }

  const targetedData = await Employee.findOne({ employeeId: id });

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Employee not found');
  }

  // Delete photo from Cloudinary if exists
  if (targetedData.imgURL) {
    // Extract the publicId from the URL (this part is after 'upload/' and before the extension)
    const publicId = targetedData.imgURL
      .split('/')
      .slice(7)
      .join('/')
      .split('.')[0];
    await deleteFromCloudinary(publicId as string);
  }

  const result = await Employee.findOneAndDelete({ employeeId: id });

  return result;
};

// // use it if file store in local disk
// const deleteEmployee = async (id: string): Promise<IEmployee | null> => {
//   if (!id) {
//     throw new ApiError(httpStatus.NOT_FOUND, 'Employee id is invalid');
//   }

//   const targetedData = await Employee.findOne({ employeeId: id });

//   if (!targetedData) {
//     throw new ApiError(httpStatus.NOT_FOUND, 'Employee not found');
//   }

//   if (targetedData.imgPath) {
//     const filePath = path.join(
//       __dirname,
//       '..',
//       '..',
//       '..',
//       '..',
//       '..',
//       'public',
//       'uploads',
//       targetedData.imgPath,
//     );

//     // Check if the previous image exists
//     fs.access(filePath, fs.constants.F_OK, err => {
//       if (err) {
//         // Handle the case where the file doesn't exist
//         throw new Error(`File does not exist: ${err.message}`);
//       } else {
//         // Remove the previous image
//         fs.unlink(filePath, unlinkErr => {
//           if (unlinkErr) {
//             throw new Error(
//               `Cannot delete previous image: ${unlinkErr.message}`,
//             );
//           }
//         });
//       }
//     });
//   }

//   const result = await Employee.findOneAndDelete({ employeeId: id });

//   return result;
// };

export const getTotalActiveEmployeesByDepartment = async () => {
  const result = await Employee.aggregate([
    {
      $match: {
        status: 'active', // Filter only active employees
      },
    },
    {
      $group: {
        _id: '$department', // Group by department
        totalEmployees: { $count: {} }, // Count employees in each department
      },
    },
    {
      $project: {
        department: '$_id', // Include department
        totalEmployees: 1, // Include totalEmployees
        _id: 0, // Exclude _id field
      },
    },
  ]);

  return result;
};

export const EmployeeService = {
  createEmployee,
  getAllEmployees,
  getSingleEmployee,
  updateEmployee,
  deleteEmployee,
  getTotalActiveEmployeesByDepartment,
};
