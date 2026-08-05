import { Role, Status } from '@prisma/client';
import bcrypt from 'bcrypt';
import { prisma } from './utils/prisma';

async function main() {
  console.log('Starting seed...');

  // 1. Create Super Admin
  const superAdminPassword = await bcrypt.hash('admin123', 10);
  const superAdmin = await prisma.user.upsert({
    where: { email: 'super@hrms.com' },
    update: {},
    create: {
      email: 'super@hrms.com',
      passwordHash: superAdminPassword,
      role: Role.SUPER_ADMIN,
    },
  });
  console.log('Super Admin created:', superAdmin.email);

  // 2. Create a Company
  const company = await prisma.company.upsert({
    where: { domain: 'acme.com' },
    update: {},
    create: {
      name: 'Acme Corp',
      domain: 'acme.com',
      address: '123 Acme Street',
      status: Status.ACTIVE,
    },
  });
  console.log('Company created:', company.name);

  // 3. Create Company Admin (HR)
  // Must satisfy the login schema's 6-character minimum.
  const hrPassword = await bcrypt.hash('hr123456', 10);
  const hrUser = await prisma.user.upsert({
    where: { email: 'hr@acme.com' },
    update: { passwordHash: hrPassword },
    create: {
      email: 'hr@acme.com',
      passwordHash: hrPassword,
      role: Role.COMPANY_ADMIN,
      companyId: company.id,
    },
  });
  console.log('HR User created:', hrUser.email);

  // 4. Create HR Employee profile
  await prisma.employee.upsert({
    where: { userId: hrUser.id },
    update: {},
    create: {
      userId: hrUser.id,
      companyId: company.id,
      firstName: 'Alice',
      lastName: 'Admin',
      empCode: 'EMP001',
      designation: 'HR Manager',
      salary: 100000,
    },
  });

  // 5. Create Department
  const engineering = await prisma.department.create({
    data: {
      name: 'Engineering',
      companyId: company.id,
    }
  });

  // 6. Create normal Employee
  const empPassword = await bcrypt.hash('emp123', 10);
  const empUser = await prisma.user.upsert({
    where: { email: 'john@acme.com' },
    update: {},
    create: {
      email: 'john@acme.com',
      passwordHash: empPassword,
      role: Role.EMPLOYEE,
      companyId: company.id,
    },
  });
  console.log('Employee User created:', empUser.email);

  await prisma.employee.upsert({
    where: { userId: empUser.id },
    update: {},
    create: {
      userId: empUser.id,
      companyId: company.id,
      firstName: 'John',
      lastName: 'Doe',
      empCode: 'EMP002',
      departmentId: engineering.id,
      designation: 'Software Engineer',
      salary: 80000,
    },
  });

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
