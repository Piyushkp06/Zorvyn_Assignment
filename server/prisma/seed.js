import { PrismaClient } from '@prisma/client';
import { hash } from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Cleaning up existing data...');
  await prisma.record.deleteMany();
  await prisma.user.deleteMany();

  console.log('Creating users...');
  const password = await hash('password123', 10);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@test.com',
      name: 'Admin User',
      password,
      role: 'ADMIN',
    },
  });

  const analyst = await prisma.user.create({
    data: {
      email: 'analyst@test.com',
      name: 'Analyst User',
      password,
      role: 'ANALYST',
    },
  });

  const viewer = await prisma.user.create({
    data: {
      email: 'viewer@test.com',
      name: 'Viewer User',
      password,
      role: 'VIEWER',
    },
  });

  console.log('Creating records...');
  
  await prisma.record.createMany({
    data: [
      { amount: 5000, type: 'INCOME', category: 'Salary', notes: 'Jan Salary', userId: admin.id, date: new Date('2026-01-01') },
      { amount: 150, type: 'EXPENSE', category: 'Groceries', notes: 'Walmart', userId: admin.id, date: new Date('2026-01-05') },
      { amount: 100, type: 'EXPENSE', category: 'Utilities', notes: 'Electric Bill', userId: admin.id, date: new Date('2026-01-10') },
      { amount: 2000, type: 'INCOME', category: 'Freelance', notes: 'Side project', userId: analyst.id, date: new Date('2026-02-01') },
      { amount: 300, type: 'EXPENSE', category: 'Dining', notes: 'Restaurant', userId: admin.id, date: new Date('2026-02-14') },
      { amount: 1200, type: 'EXPENSE', category: 'Rent', notes: 'Feb Rent', userId: analyst.id, date: new Date('2026-02-01') },
      { amount: 50, type: 'EXPENSE', category: 'Entertainment', notes: 'Movie ticket', userId: viewer.id, date: new Date('2026-02-20') },
    ],
  });

  console.log('Seeding completed successfully!');
  console.log('--------------------------------------------------');
  console.log('TEST CREDENTIALS (Password for all is: password123)');
  console.log('Admin:   admin@test.com');
  console.log('Analyst: analyst@test.com');
  console.log('Viewer:  viewer@test.com');
  console.log('--------------------------------------------------');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
