import { Request, Response } from 'express';
import httpStatus from 'http-status';
import { EmployeeService } from './employee.service';
import { IEmployee } from './employee.interface';
import catchAsync from '../../../../shared/catchAsync';
import sendResponse from '../../../../shared/sendResponse';
import queryFilters from '../../../../shared/queryFilters';
import { Employee } from './employee.model';
import { deleteRequestFiles } from '../../../../helpers/deleteRequestFiles';
import {
  deleteFromCloudinary,
  uploadToCloudinary,
} from '../../../../helpers/uploader';
// import { logger } from '../../../../shared/logger';

const createEmployee = catchAsync(async (req: Request, res: Response) => {
  const targetedData = await Employee.findOne({
    contactNo: req.body?.contactNo,
  }).select('contactNo');

  if (targetedData) {
    throw new Error('Employee already exist');
  }

  const payload = req.body;
  payload.createdBy = req.user?._id;

  if (req.file) {
    const { url } = await uploadToCloudinary(req.file, {
      folder: 'employees', // Optional: specify a folder for the upload
    });
    payload.imgURL = url;
  }

  const result = await EmployeeService.createEmployee(payload);

  sendResponse<IEmployee>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Employee create successfully!',
    data: result,
  });
});

// // use it if file store in local disk
// const createEmployee = catchAsync(async (req: Request, res: Response) => {
//   const targetedData = await Employee.findOne({
//     contactNo: req.body?.contactNo,
//   }).select('contactNo');

//   if (targetedData) {
//     if (req.file) {
//       deleteRequestFiles(req);
//     }
//     throw new Error('Employee already exist');
//   }

//   const payload = req.body;
//   payload.createdBy = req.user?._id;

//   if (req.file) {
//     payload.imgPath = `${req?.file?.fieldname}/${req?.file?.filename}`;
//   }

//   const result = await EmployeeService.createEmployee(payload);

//   sendResponse<IEmployee>(res, {
//     statusCode: httpStatus.OK,
//     success: true,
//     message: 'Employee create successfully!',
//     data: result,
//   });
// });

const getAllEmployees = catchAsync(async (req: Request, res: Response) => {
  const filters = queryFilters(
    req.query as Record<string, string | undefined>,
    req,
  );
  const result = await EmployeeService.getAllEmployees(
    filters.filters,
    filters.queries,
  );
  sendResponse<IEmployee[]>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Employee retrieved successfully!',
    meta: result.meta,
    data: result.data,
  });
});

const getSingleEmployee = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await EmployeeService.getSingleEmployee(id);

  sendResponse<IEmployee>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Employee retrieved successfully!',
    data: result,
  });
});

const updateEmployee = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  // Find the targeted employee
  const employee = await Employee.findOne({ employeeId: id });

  if (!employee) {
    if (req.file) {
      deleteRequestFiles(req);
    }
    throw new Error('No employee found!');
  }

  // Extract data and prepare for update
  // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
  const { employeeId, createdBy, baseSalary, salary, ...updatedData } =
    req.body;

  updatedData.updatedBy = req.user?._id;

  if (req.file) {
    // Upload new imgURL
    const { url } = await uploadToCloudinary(req.file, {
      folder: 'employees',
    });
    updatedData.imgURL = url;

    // Delete existing photo from Cloudinary
    if (employee.imgURL) {
      // Extract the publicId from the URL (this part is after 'upload/' and before the extension)
      const publicId = employee.imgURL
        .split('/')
        .slice(7)
        .join('/')
        .split('.')[0];
      await deleteFromCloudinary(publicId as string);
    }
  }

  // Update employee record
  const result = await EmployeeService.updateEmployee(id, updatedData);

  sendResponse<IEmployee>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Employee updated successfully!',
    data: result,
  });
});

// // use it if file store in local disk
// const updateEmployee = catchAsync(async (req: Request, res: Response) => {
//   const { id } = req.params;

//   // Find the targeted employee
//   const targetedData = await Employee.findOne({ employeeId: id });

//   if (!targetedData) {
//     if (req.file) {
//       deleteRequestFiles(req);
//     }
//     throw new Error('No employee found!');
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

//   // Extract data and prepare for update
//   // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
//   const { employeeId, createdBy, baseSalary, salary, ...updatedData } =
//     req.body;

//   updatedData.updatedBy = req.user?._id;

//   // Update with the new image if uploaded
//   if (req.file) {
//     updatedData.imgPath = `${req.file.fieldname}/${req.file.filename}`;
//   }

//   // Update employee record
//   const result = await EmployeeService.updateEmployee(id, updatedData);

//   sendResponse<IEmployee>(res, {
//     statusCode: httpStatus.OK,
//     success: true,
//     message: 'Employee updated successfully!',
//     data: result,
//   });
// });

const deleteEmployee = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await EmployeeService.deleteEmployee(id);
  sendResponse<IEmployee>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Employee deleted successfully!',
    data: result,
  });
});

const getTotalActiveEmployeesByDepartment = catchAsync(
  async (req: Request, res: Response) => {
    const result = await EmployeeService.getTotalActiveEmployeesByDepartment();
    sendResponse<IEmployee[]>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Employee deleted successfully!',
      data: result,
    });
  },
);

export const EmployeeController = {
  createEmployee,
  getAllEmployees,
  getSingleEmployee,
  updateEmployee,
  deleteEmployee,
  getTotalActiveEmployeesByDepartment,
};
