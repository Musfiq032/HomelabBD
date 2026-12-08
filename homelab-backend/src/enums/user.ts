/* eslint-disable no-unused-vars */
export enum ENUM_USER_ROLE {
  PATIENT = 'patient',
  PROVIDER = 'provider',
  HOSPITAL = 'hospital',
  SUPER_ADMIN = 'super_admin',
  ADMIN = 'admin',
  ACCOUNT_ADMIN = 'account_admin',
  RENT_COLLECTOR = 'rent_collector',
  REPORT_PROCESSOR = 'report_processor',
  GENERAL_USER = 'general_user',
  HR_ADMIN = 'hr_admin',
}

export enum ENUM_USER_PERMISSION {
  SAMPLE_COLLECTION = 'sample-collection',
  CREATE_SERVICE = 'create-service',
  CREATE_USER = 'create-user',
  CREATE_SERVICE_BILL = 'create-service-bill',
  REFERRAL_COMMISSION = 'referral-commission',
  REFERRAL_COMMISSION_UPDATE = 'referral-commission-update',
  HR_MANAGEMENT = 'hr-management',
  B2B_MANAGEMENT = 'b2b-management',
  MARKETING_MANAGEMENT = 'marketing-management',
  DASHBOARD_MANAGEMENT = 'dashboard-management',
  ASSIGNED_PROVIDER = 'assigned-provider',
  REPORT_MANAGEMENT = 'report-management',
  PRESCRIPTION_MANAGEMENT = 'prescription-management',
  FEEDBACK_MANAGEMENT = 'feedback-management',
  HOSPITAL_BILL_MANAGEMENT = 'hospital-bill-management',
}
