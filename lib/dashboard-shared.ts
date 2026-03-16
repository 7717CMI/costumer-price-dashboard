export const PROJECT_TYPES = ["All", "Commercial", "Industrial", "Utility", "Government"] as const;

export type ProjectType = (typeof PROJECT_TYPES)[number];

export type DashboardRecord = {
  projectNo: string;
  projectName: string;
  developer: string;
  projectType: string;
  zone: string;
  stateDistrict: string;
  capacityMw: number;
  epcProvider: string;
  estimatedEpcValue: number;
  decisionMaker: string;
  designation: string;
  contactNumber: string;
  email: string;
  tenderDate: string;
  expectedStartDate: string;
  expectedCommissioningDate: string;
  currentStatus: string;
  remarks: string;
  tenderPassed: boolean;
  weekLabel: string;
};
