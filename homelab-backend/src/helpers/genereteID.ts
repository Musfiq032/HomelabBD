// import { IAdmission } from '../app/modules/admission/admission.interface';
// import { Admission } from '../app/modules/admission/admission.model';
// import { IBill } from '../app/modules/bill/bill.interface';
// import { Bill } from '../app/modules/bill/bill.model';
// import { IDoctorAppointment } from '../app/modules/doctor-appointment/doctorAppointment.interface';
// import { DoctorAppointment } from '../app/modules/doctor-appointment/doctorAppointment.model';
// import { IGeneralBill } from '../app/modules/general-bill/generalBill.interface';
// import { GeneralBill } from '../app/modules/general-bill/generalBill.model';
// import { IOPDBill } from '../app/modules/OPD-bill/OPDBill.interface';
// import { OPDBill } from '../app/modules/OPD-bill/OPDBill.model';
// import { IPatient } from '../app/modules/patient/patient.interface';
// import { Patient } from '../app/modules/patient/patient.model';
// import { IPrescription } from '../app/modules/prescription/prescription.interface';
// import { Prescription } from '../app/modules/prescription/prescription.model';
// import { IReferral } from '../app/modules/referral/referral.interface';
// import { Referral } from '../app/modules/referral/referral.model';

import { Hospital } from '../app/modules/hospital/hospital.model';
import { IOrder } from '../app/modules/order/order.interface';
import { Order } from '../app/modules/order/order.model';

// // Custom function to generate the Patient ID
// export const generatePID = async () => {
//   const currentYear: number = new Date().getFullYear();

//   // Set the time  for both startDate and endDate
//   const startDate: Date = new Date(currentYear, 0, 1, 0, 0, 0, 0);
//   const endDate: Date = new Date(currentYear, 11, 31, 23, 59, 59, 999);

//   let PID;

//   const lastCollection: IPatient[] | null = await Patient.find({
//     createdAt: { $gte: startDate, $lte: endDate },
//   })
//     .sort({ PID: -1 })
//     .limit(1)
//     .exec();

//   if (lastCollection.length > 0) {
//     PID = parseInt(lastCollection[0].PID) + 1;
//   } else {
//     PID = `${new Date().getFullYear().toString().substring(2)}000001`;
//   }

//   return PID;
// };

// // Custom function to generate the Prescripton ID
// export const generatePSID = async () => {
//   const currentYear: number = new Date().getFullYear();

//   // Set the time  for both startDate and endDate
//   const startDate: Date = new Date(currentYear, 0, 1, 0, 0, 0, 0);
//   const endDate: Date = new Date(currentYear, 11, 31, 23, 59, 59, 999);

//   let PSID;

//   const lastCollection: IPrescription[] | null = await Prescription.find({
//     createdAt: { $gte: startDate, $lte: endDate },
//   })
//     .sort({ PSID: -1 })
//     .limit(1)
//     .exec();

//   if (lastCollection.length > 0) {
//     PSID = parseInt(lastCollection[0].PSID) + 1;
//   } else {
//     PSID = `${new Date().getFullYear().toString().substring(2)}000001`;
//   }

//   return PSID;
// };

// // Custom function to generate the Bill ID
export const generateORDERID = async () => {
  const currentYear: number = new Date().getFullYear();

  // Set the time  for both startDate and endDate
  const startDate: Date = new Date(currentYear, 0, 1, 0, 0, 0, 0);
  const endDate: Date = new Date(currentYear, 11, 31, 23, 59, 59, 999);

  let ORDERID;

  const lastCollection: IOrder[] | null = await Order.find({
    createdAt: { $gte: startDate, $lte: endDate },
  })
    .sort({ ORDERID: -1 })
    .limit(1)
    .lean()
    .exec();

  if (lastCollection.length > 0) {
    ORDERID = parseInt(lastCollection[0].ORDERID) + 1;
  } else {
    ORDERID = `${new Date().getFullYear().toString().substring(2)}000001`;
  }

  return ORDERID;
};

// Custom function to generate the Hospital ID
export const generateHospitalID = async (): Promise<string> => {
  const now = new Date();
  const year = now.getFullYear(); // current year
  const month = now.getMonth(); // 0-indexed (current month - 1)

  // Format year and month for the ID
  const yearPart = year.toString().slice(-2); // last two digits of the year
  const monthPart = (month + 1).toString().padStart(2, '0'); // month in "MM" format

  // Start and end dates for the current year
  const startDate = new Date(year, 0, 1, 0, 0, 0, 0);
  const endDate = new Date(year, 11, 31, 23, 59, 59, 999);

  // Get the last hospital for the current year
  const lastCollection = await Hospital.find({
    createdAt: { $gte: startDate, $lte: endDate },
  })
    .sort({ code: -1 })
    .limit(1)
    .lean()
    .exec();

  let sequence = 1;

  if (lastCollection.length > 0) {
    const lastCode = lastCollection[0].code; // e.g., "25050005"
    const lastSequence = parseInt(lastCode.slice(-4)); // Get "0005"
    sequence = lastSequence + 1;
  }

  const sequencePart = sequence.toString().padStart(4, '0'); // e.g., "0001"

  return `${yearPart}${monthPart}${sequencePart}`; // "25050001"
};

// // Custom function to generate the Bill ID
// export const generateOPDOrder = async () => {
//   const currentYear: number = new Date().getFullYear();

//   // Set the time  for both startDate and endDate
//   const startDate: Date = new Date(currentYear, 0, 1, 0, 0, 0, 0);
//   const endDate: Date = new Date(currentYear, 11, 31, 23, 59, 59, 999);

//   let Order;

//   const lastCollection: IOPDBill[] | null = await OPDBill.find({
//     createdAt: { $gte: startDate, $lte: endDate },
//   })
//     .sort({ Order: -1 })
//     .limit(1)
//     .exec();

//   if (lastCollection.length > 0) {
//     Order = parseInt(lastCollection[0].Order) + 1;
//   } else {
//     Order = `${new Date().getFullYear().toString().substring(2)}000001`;
//   }

//   return Order;
// };

// // Custom function to generate the Bill ID
// export const generateGeneralOrder = async () => {
//   const currentYear: number = new Date().getFullYear();

//   // Set the time  for both startDate and endDate
//   const startDate: Date = new Date(currentYear, 0, 1, 0, 0, 0, 0);
//   const endDate: Date = new Date(currentYear, 11, 31, 23, 59, 59, 999);

//   let Order;

//   const lastCollection: IGeneralBill[] | null = await GeneralBill.find({
//     createdAt: { $gte: startDate, $lte: endDate },
//   })
//     .sort({ Order: -1 })
//     .limit(1)
//     .exec();

//   if (lastCollection.length > 0) {
//     Order = parseInt(lastCollection[0].Order) + 1;
//   } else {
//     Order = `${new Date().getFullYear().toString().substring(2)}000001`;
//   }

//   return Order;
// };

// // Custom function to generate the Admission ID
// export const generateAdmissionOrder = async () => {
//   const currentYear: number = new Date().getFullYear();

//   // Set the time  for both startDate and endDate
//   const startDate: Date = new Date(currentYear, 0, 1, 0, 0, 0, 0);
//   const endDate: Date = new Date(currentYear, 11, 31, 23, 59, 59, 999);

//   let Order;

//   const lastCollection: IAdmission[] | null = await Admission.find({
//     createdAt: { $gte: startDate, $lte: endDate },
//   })
//     .sort({ Order: -1 })
//     .limit(1)
//     .exec();

//   if (lastCollection.length > 0) {
//     Order = parseInt(lastCollection[0].Order) + 1;
//   } else {
//     Order = `${new Date().getFullYear().toString().substring(2)}000001`;
//   }

//   return Order;
// };

// // Custom function to generate the Referral ID
// export const generateReferralID = async () => {
//   const currentYear: number = new Date().getFullYear();

//   // Set the time  for both startDate and endDate
//   const startDate: Date = new Date(currentYear, 0, 1, 0, 0, 0, 0);
//   const endDate: Date = new Date(currentYear, 11, 31, 23, 59, 59, 999);

//   let code;

//   const lastCollection: IReferral[] | null = await Referral.find({
//     createdAt: { $gte: startDate, $lte: endDate },
//   })
//     .sort({ code: -1 })
//     .limit(1)
//     .exec();

//   if (lastCollection.length > 0) {
//     code = parseInt(lastCollection[0].code) + 1;
//   } else {
//     code = `${new Date().getFullYear().toString().substring(2)}0001`;
//   }

//   return code;
// };

// // Custom function to generate the Appointment ID
// export const generateAPID = async () => {
//   const currentYear: number = new Date().getFullYear();

//   // Set the time  for both startDate and endDate
//   const startDate: Date = new Date(currentYear, 0, 1, 0, 0, 0, 0);
//   const endDate: Date = new Date(currentYear, 11, 31, 23, 59, 59, 999);

//   let APID;

//   const lastID: IDoctorAppointment[] | null = await DoctorAppointment.find({
//     createdAt: { $gte: startDate, $lte: endDate },
//   })
//     .sort({ APID: -1 })
//     .limit(1)
//     .exec();

//   if (lastID.length > 0) {
//     APID = parseInt(lastID[0].APID) + 1;
//   } else {
//     APID = `${new Date().getFullYear().toString().substring(2)}000001`;
//   }

//   return APID;
// };
