import { PrismaClient, RoleCode, EmployeeStatus, AssignmentStatus, TimesheetStatus, BonusMetric } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const hierarchy = [
  {
    division: "Corp",
    sgms: [
      { name: "Healthcare & Education", sectors: ["Healthcare", "Education", "NHS"] },
      {
        name: "Government",
        sectors: ["Council Offices", "Housing", "Foreign Government", "Services"]
      },
      {
        name: "Hospitality & Leisure",
        sectors: ["Hotels", "Food and Beverage", "Sports and Fitness", "Key Accounts"]
      },
      { name: "Retail & Consumer Services", sectors: ["Retail", "Entertainment"] },
      { name: "Industrial & Manufacturing", sectors: ["Manufacturing", "Agriculture"] },
      { name: "Charity & Religious", sectors: ["Charity", "Religious Buildings"] },
      { name: "Real Estate & Property Management", sectors: ["Office", "Property"] }
    ]
  },
  {
    division: "Insurance",
    sgms: [
      {
        name: "Insurance",
        sectors: ["Insurance Commercial", "Insurance Domestic", "Insurance Utilities"]
      }
    ]
  },
  {
    division: "Home Owner",
    sgms: [
      {
        name: "Home Owner & Private Landlord",
        sectors: ["Home Owner", "Private Landlord"]
      }
    ]
  }
] as const;

async function role(code: RoleCode, name: string, description: string) {
  return prisma.role.upsert({
    where: { code },
    update: { name, description },
    create: { code, name, description }
  });
}

async function userWithRole(input: {
  name: string;
  email: string;
  mobile?: string;
  roleCode: RoleCode;
  password: string;
}) {
  const roleRecord = await prisma.role.findUniqueOrThrow({ where: { code: input.roleCode } });
  const passwordHash = await bcrypt.hash(input.password, 12);

  const user = await prisma.user.upsert({
    where: { email: input.email },
    update: {
      name: input.name,
      mobile: input.mobile,
      passwordHash,
      isActive: true
    },
    create: {
      name: input.name,
      email: input.email,
      mobile: input.mobile,
      passwordHash,
      isActive: true
    }
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: user.id, roleId: roleRecord.id } },
    update: {},
    create: { userId: user.id, roleId: roleRecord.id }
  });

  return user;
}

async function sectorByName(name: string) {
  return prisma.sector.findFirstOrThrow({
    where: { name },
    include: { sgm: { include: { division: true } } }
  });
}

async function employee(input: {
  employeeCode: string;
  name: string;
  email: string;
  mobile: string;
  designation: string;
  baseSalary: string;
  primarySector: string;
  userId?: string;
}) {
  const sector = await sectorByName(input.primarySector);

  return prisma.employee.upsert({
    where: { employeeCode: input.employeeCode },
    update: {
      name: input.name,
      email: input.email,
      mobile: input.mobile,
      designation: input.designation,
      status: EmployeeStatus.ACTIVE,
      baseSalary: input.baseSalary,
      bonusEligible: true,
      userId: input.userId,
      primaryDivisionId: sector.sgm.divisionId,
      primarySgmId: sector.sgmId,
      primarySectorId: sector.id
    },
    create: {
      employeeCode: input.employeeCode,
      name: input.name,
      email: input.email,
      mobile: input.mobile,
      designation: input.designation,
      joiningDate: new Date("2023-04-01"),
      status: EmployeeStatus.ACTIVE,
      baseSalary: input.baseSalary,
      bonusEligible: true,
      userId: input.userId,
      primaryDivisionId: sector.sgm.divisionId,
      primarySgmId: sector.sgmId,
      primarySectorId: sector.id
    }
  });
}

async function main() {
  await role(RoleCode.SUPER_ADMIN, "Super Admin", "Full platform administration and configuration.");
  await role(RoleCode.HR_ADMIN, "HR Admin", "Employee, payroll, bonus and reporting administration.");
  await role(RoleCode.SECTOR_MANAGER, "Sector Manager", "Timesheet approvals and sector utilization oversight.");
  await role(RoleCode.EMPLOYEE, "Employee", "Timesheet submission and personal dashboard access.");

  for (const item of hierarchy) {
    const division = await prisma.division.upsert({
      where: { name: item.division },
      update: {},
      create: { name: item.division }
    });

    for (const sgmItem of item.sgms) {
      const sgm = await prisma.sgm.upsert({
        where: { divisionId_name: { divisionId: division.id, name: sgmItem.name } },
        update: {},
        create: { name: sgmItem.name, divisionId: division.id }
      });

      for (const sectorName of sgmItem.sectors) {
        await prisma.sector.upsert({
          where: { sgmId_name: { sgmId: sgm.id, name: sectorName } },
          update: {},
          create: { name: sectorName, sgmId: sgm.id }
        });
      }
    }
  }

  const superAdmin = await userWithRole({
    name: "Avery Stone",
    email: "admin@workforce.local",
    mobile: "+1 555 0100",
    roleCode: RoleCode.SUPER_ADMIN,
    password: "Password123!"
  });
  await userWithRole({
    name: "Harper Lewis",
    email: "hr@workforce.local",
    mobile: "+1 555 0101",
    roleCode: RoleCode.HR_ADMIN,
    password: "Password123!"
  });
  const manager = await userWithRole({
    name: "Maya Patel",
    email: "manager@workforce.local",
    mobile: "+1 555 0102",
    roleCode: RoleCode.SECTOR_MANAGER,
    password: "Password123!"
  });
  const employeeUser = await userWithRole({
    name: "John Carter",
    email: "john@workforce.local",
    mobile: "+1 555 0103",
    roleCode: RoleCode.EMPLOYEE,
    password: "Password123!"
  });

  const john = await employee({
    employeeCode: "EMP-1001",
    name: "John Carter",
    email: "john@workforce.local",
    mobile: "+1 555 0103",
    designation: "Senior Technician",
    baseSalary: "62000.00",
    primarySector: "Healthcare",
    userId: employeeUser.id
  });
  await employee({
    employeeCode: "EMP-1002",
    name: "Nadia Brooks",
    email: "nadia@workforce.local",
    mobile: "+1 555 0104",
    designation: "Field Coordinator",
    baseSalary: "54000.00",
    primarySector: "Hotels"
  });
  await employee({
    employeeCode: "EMP-1003",
    name: "Leo Martin",
    email: "leo@workforce.local",
    mobile: "+1 555 0105",
    designation: "Facilities Lead",
    baseSalary: "58000.00",
    primarySector: "Insurance Commercial"
  });

  const healthcare = await sectorByName("Healthcare");
  const hotels = await sectorByName("Hotels");
  const retail = await sectorByName("Retail");

  await prisma.assignment.upsert({
    where: { id: "seed-assignment-john-hotels" },
    update: {
      status: AssignmentStatus.ACTIVE,
      startDate: new Date("2026-05-01"),
      endDate: new Date("2026-05-15"),
      notes: "Covering planned maintenance demand."
    },
    create: {
      id: "seed-assignment-john-hotels",
      employeeId: john.id,
      primarySectorId: healthcare.id,
      targetSectorId: hotels.id,
      startDate: new Date("2026-05-01"),
      endDate: new Date("2026-05-15"),
      status: AssignmentStatus.ACTIVE,
      assignedById: manager.id,
      reason: "Temporary hotel sector staffing support",
      notes: "Covering planned maintenance demand."
    }
  });

  const bonusRules = [
    { name: "External hours 1-20", metric: BonusMetric.HOURS, minValue: 1, maxValue: 20, amount: "100.00" },
    { name: "External hours 21-50", metric: BonusMetric.HOURS, minValue: 21, maxValue: 50, amount: "300.00" },
    { name: "External hours 51+", metric: BonusMetric.HOURS, minValue: 51, maxValue: null, amount: "500.00" },
    { name: "External days 1-5", metric: BonusMetric.DAYS, minValue: 1, maxValue: 5, amount: "100.00" },
    { name: "External days 6-10", metric: BonusMetric.DAYS, minValue: 6, maxValue: 10, amount: "250.00" },
    { name: "External days 11+", metric: BonusMetric.DAYS, minValue: 11, maxValue: null, amount: "500.00" }
  ];

  for (const rule of bonusRules) {
    await prisma.bonusRule.upsert({
      where: { id: `seed-${rule.metric.toLowerCase()}-${rule.minValue}` },
      update: rule,
      create: {
        id: `seed-${rule.metric.toLowerCase()}-${rule.minValue}`,
        ...rule,
        effectiveFrom: new Date("2026-01-01"),
        isActive: true
      }
    });
  }

  const timesheetRows = [
    { id: "seed-ts-1", date: "2026-05-02", sector: hotels.name, hours: "8.00" },
    { id: "seed-ts-2", date: "2026-05-03", sector: hotels.name, hours: "8.00" },
    { id: "seed-ts-3", date: "2026-05-04", sector: hotels.name, hours: "8.00" },
    { id: "seed-ts-4", date: "2026-05-05", sector: hotels.name, hours: "8.00" },
    { id: "seed-ts-5", date: "2026-05-06", sector: hotels.name, hours: "8.00" },
    { id: "seed-ts-6", date: "2026-05-07", sector: hotels.name, hours: "8.00" },
    { id: "seed-ts-7", date: "2026-05-08", sector: hotels.name, hours: "8.00" },
    { id: "seed-ts-8", date: "2026-05-09", sector: retail.name, hours: "4.00" }
  ];

  for (const row of timesheetRows) {
    const workedSector = await sectorByName(row.sector);
    await prisma.timesheet.upsert({
      where: { id: row.id },
      update: {
        totalHours: row.hours,
        status: TimesheetStatus.APPROVED
      },
      create: {
        id: row.id,
        employeeId: john.id,
        workDate: new Date(row.date),
        divisionWorkedId: workedSector.sgm.divisionId,
        sgmWorkedId: workedSector.sgmId,
        sectorWorkedId: workedSector.id,
        checkIn: new Date(`${row.date}T09:00:00.000Z`),
        checkOut: new Date(`${row.date}T17:00:00.000Z`),
        totalHours: row.hours,
        status: TimesheetStatus.APPROVED,
        notes: "Seeded approved external work log."
      }
    });
  }

  await prisma.auditLog.create({
    data: {
      actorId: superAdmin.id,
      action: "CREATE",
      entity: "SeedData",
      metadata: { message: "Initial workforce allocation seed completed" }
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
