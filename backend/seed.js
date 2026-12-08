require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const SEED_DOCTORS = [
  {
    name: 'Dr. Aarav Mehta',
    specialization: 'General Physician',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Sharma',
    specialization: 'Dermatologist',
    consultationFee: 700,
    isAvailable: true,
  },
  {
    name: 'Dr. Kabir Patel',
    specialization: 'Cardiologist',
    consultationFee: 1200,
    isAvailable: false,
  },
  {
    name: 'Dr. Sneha Joshi',
    specialization: 'Pediatrician',
    consultationFee: 600,
    isAvailable: true,
  },
];

async function seed() {
  await connectDB();

  const existingDoctors = await Doctor.countDocuments();
  if (existingDoctors === 0) {
    await Doctor.insertMany(SEED_DOCTORS);
    console.log(`Seeded ${SEED_DOCTORS.length} doctors.`);
  } else {
    console.log(`Doctors already exist (${existingDoctors}); skipping doctor seed.`);
  }

  const doctorEmail = 'doctor@medislot.com';
  const existingDoctorUser = await User.findOne({ email: doctorEmail });
  if (!existingDoctorUser) {
    const hashedPassword = await bcrypt.hash('Doctor@123', 10);
    await User.create({
      name: 'Dr. Aarav Mehta',
      email: doctorEmail,
      password: hashedPassword,
      phone: '9876543210',
      role: 'doctor',
    });
    console.log(`Seeded doctor login account: ${doctorEmail}`);
  } else {
    console.log(`Doctor login account (${doctorEmail}) already exists.`);
  }

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
