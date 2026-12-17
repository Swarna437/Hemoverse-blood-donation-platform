/**
 * Seeds the database with realistic sample data via the app's own
 * repositories (as opposed to database/seed.sql, which does the same thing
 * with raw INSERT statements for direct use in MySQL Workbench).
 *
 * Usage:
 *   npm run seed            populate the database
 *   npm run seed:destroy    wipe all rows (keeps the schema)
 */
import bcrypt from 'bcryptjs';
import { pool, connectDatabase, disconnectDatabase } from '@/config/database';
import { logger } from '@/config/logger';
import { userRepository } from '@/repositories/user.repository';
import { bloodRequestRepository } from '@/repositories/bloodRequest.repository';
import { donationRepository } from '@/repositories/donation.repository';
import { notificationRepository } from '@/repositories/notification.repository';
import type { BloodGroup } from '@/types';

const DEFAULT_PASSWORD = 'Password123!';

interface DonorSeed {
  name: string;
  email: string;
  bloodGroup: BloodGroup;
  gender: 'Male' | 'Female';
  donationCount: number;
  lastDonation: string | null;
  available?: boolean;
  verified?: boolean;
}

const donorSeed: DonorSeed[] = [
  { name: 'John Doe', email: 'john.doe@example.com', bloodGroup: 'O+', gender: 'Male', donationCount: 12, lastDonation: '2026-06-15' },
  { name: 'Ananya Rao', email: 'ananya.rao@example.com', bloodGroup: 'O+', gender: 'Female', donationCount: 8, lastDonation: '2026-05-02' },
  { name: 'Vikram Nair', email: 'vikram.nair@example.com', bloodGroup: 'O-', gender: 'Male', donationCount: 15, lastDonation: '2026-07-01' },
  { name: 'Priya Sundar', email: 'priya.sundar@example.com', bloodGroup: 'A+', gender: 'Female', donationCount: 3, lastDonation: '2026-01-18' },
  { name: 'Arjun Mehta', email: 'arjun.mehta@example.com', bloodGroup: 'B+', gender: 'Male', donationCount: 21, lastDonation: '2025-12-11', available: false },
  { name: 'Deepika Menon', email: 'deepika.menon@example.com', bloodGroup: 'AB+', gender: 'Female', donationCount: 5, lastDonation: '2026-04-22' },
  { name: 'Karthik Iyer', email: 'karthik.iyer@example.com', bloodGroup: 'A-', gender: 'Male', donationCount: 9, lastDonation: '2026-06-30' },
  { name: 'Meera Pillai', email: 'meera.pillai@example.com', bloodGroup: 'B-', gender: 'Female', donationCount: 2, lastDonation: null, verified: false },
  { name: 'Rohan Kapoor', email: 'rohan.kapoor@example.com', bloodGroup: 'O+', gender: 'Male', donationCount: 12, lastDonation: '2026-03-09' },
  { name: 'Sneha Reddy', email: 'sneha.reddy@example.com', bloodGroup: 'AB-', gender: 'Female', donationCount: 6, lastDonation: '2025-11-05', available: false },
  { name: 'Farhan Ali', email: 'farhan.ali@example.com', bloodGroup: 'O-', gender: 'Male', donationCount: 18, lastDonation: '2026-07-14' },
];

async function seed(): Promise<void> {
  await connectDatabase();

  const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, 10);

  const createdUsers = [];
  for (let i = 0; i < donorSeed.length; i++) {
    const d = donorSeed[i];
    const user = await userRepository.create({
      name: d.name,
      email: d.email,
      password: hashedPassword,
      phone: `+91 90000 ${String(10000 + i).slice(-5)}`,
      dateOfBirth: '1994-05-12',
      gender: d.gender,
      bloodGroup: d.bloodGroup,
      city: 'Chennai',
      address: '14 Anna Salai',
      state: 'Tamil Nadu',
      postalCode: '600002',
      isDonor: true,
      available: d.available !== false,
    });
    createdUsers.push(user);
  }

  const admin = await userRepository.create({
    name: 'Priya Sharma',
    email: 'admin@lifedrop.app',
    password: hashedPassword,
    phone: '+91 90000 99999',
    dateOfBirth: '1990-01-01',
    gender: 'Female',
    bloodGroup: 'O+',
    role: 'admin',
    city: 'Chennai',
    address: 'LifeDrop HQ',
    state: 'Tamil Nadu',
    postalCode: '600001',
    isDonor: false,
    available: false,
  });

  const [john, ananya, vikram] = createdUsers;

  const req1 = await bloodRequestRepository.create({
    requesterId: john.id,
    requesterName: john.name,
    patientName: 'Ramesh Kumar',
    bloodGroup: 'O-',
    units: 2,
    urgency: 'Critical',
    hospitalName: 'Apollo Hospital',
    hospitalAddress: 'Greams Road',
    city: 'Chennai',
    requiredDate: '2026-08-21',
    requiredTime: '18:00',
    contactNumber: '+91 90000 11111',
    additionalInfo: 'Emergency surgery scheduled tonight.',
  });

  await bloodRequestRepository.create({
    requesterId: ananya.id,
    requesterName: ananya.name,
    patientName: 'Lakshmi Iyer',
    bloodGroup: 'B+',
    units: 1,
    urgency: 'Urgent',
    hospitalName: 'Fortis Malar Hospital',
    hospitalAddress: 'Adyar',
    city: 'Chennai',
    requiredDate: '2026-08-22',
    requiredTime: '10:00',
    contactNumber: '+91 90000 22222',
  });

  await bloodRequestRepository.create({
    requesterId: vikram.id,
    requesterName: vikram.name,
    patientName: 'Suresh Babu',
    bloodGroup: 'A+',
    units: 3,
    urgency: 'Normal',
    hospitalName: 'MIOT International',
    hospitalAddress: 'Manapakkam',
    city: 'Chennai',
    requiredDate: '2026-08-25',
    requiredTime: '09:00',
    contactNumber: '+91 90000 33333',
  });

  await donationRepository.create({
    donorId: john.id,
    date: '2026-06-15',
    bloodGroup: 'O+',
    hospital: 'Apollo Hospital',
    city: 'Chennai',
    status: 'Completed',
  });
  await donationRepository.create({
    donorId: john.id,
    date: '2026-03-02',
    bloodGroup: 'O+',
    hospital: 'Fortis Malar Hospital',
    city: 'Chennai',
    status: 'Completed',
  });
  await donationRepository.create({
    donorId: john.id,
    date: '2026-09-10',
    bloodGroup: 'O+',
    hospital: 'Apollo Hospital',
    city: 'Chennai',
    status: 'Scheduled',
  });

  await notificationRepository.create({
    userId: john.id,
    category: 'Emergency',
    icon: 'urgent',
    title: 'Urgent Blood Request',
    message: 'Someone nearby needs O- blood.',
    relatedRequestId: req1.id,
  });
  await notificationRepository.create({
    userId: john.id,
    category: 'Donations',
    icon: 'completed',
    title: 'Donation Completed',
    message: 'Your donation has been recorded successfully.',
  });

  logger.info('✔ Seed complete:');
  logger.info(`  ${createdUsers.length + 1} users (incl. 1 admin)`);
  logger.info('  3 blood requests, 3 donations, 2 notifications');
  logger.info('');
  logger.info('Demo login (any seeded donor or the admin):');
  logger.info(`  Donor  → john.doe@example.com / ${DEFAULT_PASSWORD}`);
  logger.info(`  Admin  → admin@lifedrop.app / ${DEFAULT_PASSWORD}`);
  void admin;

  await disconnectDatabase();
  process.exit(0);
}

async function destroy(): Promise<void> {
  await connectDatabase();
  await pool.query('SET FOREIGN_KEY_CHECKS = 0');
  await pool.query('TRUNCATE TABLE notifications');
  await pool.query('TRUNCATE TABLE donations');
  await pool.query('TRUNCATE TABLE blood_request_responders');
  await pool.query('TRUNCATE TABLE blood_requests');
  await pool.query('TRUNCATE TABLE users');
  await pool.query('SET FOREIGN_KEY_CHECKS = 1');
  logger.info('✔ All tables truncated.');
  await disconnectDatabase();
  process.exit(0);
}

const run = process.argv.includes('--destroy') ? destroy : seed;

run().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  pool.end().finally(() => process.exit(1));
});
