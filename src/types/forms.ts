export type SectorOption = {
  id: string;
  name: string;
  sgmId: string;
  sgmName: string;
  divisionId: string;
  divisionName: string;
};

export type EmployeeOption = {
  id: string;
  name: string;
  employeeCode: string;
  primarySectorId: string;
};

export type ActionState = {
  ok: boolean;
  message: string;
};
