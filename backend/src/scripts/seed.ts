import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import dns from 'dns';

try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {
  // Ignore in environments where custom DNS servers cannot be set
}

dotenv.config({ path: path.join(__dirname, '../../.env') });

const MONGODB_URI = process.env.MONGODB_URI;

const clinicsData = [
  {
    name: 'Pimpri Dental Care',
    category: 'Dental',
    address: '12, Sector 7, Pimpri',
    locality: 'Pimpri',
    city: 'Pune',
    state: 'Maharashtra',
    services: ['Dental Consultation', 'Teeth Cleaning', 'Braces', 'Root Canal'],
    consultationFee: 300,
    phone: '+91-20-12345678',
    rating: 4.5,
    ratingCount: 128,
    isActive: true,
  },
  {
    name: 'Chinchwad Eye Clinic',
    category: 'Eye',
    address: '45, Main Road, Chinchwad',
    locality: 'Chinchwad',
    city: 'Pune',
    state: 'Maharashtra',
    services: ['Eye Consultation', 'Vision Test', 'Cataract Surgery', 'LASIK Consultation'],
    consultationFee: 400,
    phone: '+91-20-23456789',
    rating: 4.7,
    ratingCount: 95,
    isActive: true,
  },
  {
    name: 'Pune General Physician Clinic',
    category: 'General Medicine',
    address: '8, Camp Area, Pune',
    locality: 'Camp',
    city: 'Pune',
    state: 'Maharashtra',
    services: ['General Consultation', 'Fever & Cold', 'Diabetes Management', 'Health Check-up'],
    consultationFee: 250,
    phone: '+91-20-34567890',
    rating: 4.3,
    ratingCount: 210,
    isActive: true,
  },
  {
    name: 'Kothrud Skin & Dermatology',
    category: 'Dermatology',
    address: '22, Karve Road, Kothrud',
    locality: 'Kothrud',
    city: 'Pune',
    state: 'Maharashtra',
    services: ['Skin Consultation', 'Acne Treatment', 'Hair Fall Treatment', 'Cosmetic Dermatology'],
    consultationFee: 500,
    phone: '+91-20-45678901',
    rating: 4.6,
    ratingCount: 87,
    isActive: true,
  },
  {
    name: 'Baner Orthopedic Center',
    category: 'Orthopedic',
    address: '56, Baner Road, Baner',
    locality: 'Baner',
    city: 'Pune',
    state: 'Maharashtra',
    services: ['Orthopedic Consultation', 'Joint Pain', 'Sports Injury', 'Physiotherapy'],
    consultationFee: 600,
    phone: '+91-20-56789012',
    rating: 4.8,
    ratingCount: 156,
    isActive: true,
  },
  {
    name: 'Hinjawadi Child Care Clinic',
    category: 'Pediatrics',
    address: '33, Phase 1, Hinjawadi',
    locality: 'Hinjawadi',
    city: 'Pune',
    state: 'Maharashtra',
    services: ['Pediatric Consultation', 'Vaccination', 'Growth Assessment', 'Child Nutrition'],
    consultationFee: 350,
    phone: '+91-20-67890123',
    rating: 4.9,
    ratingCount: 203,
    isActive: true,
  },
  {
    name: 'Viman Nagar Heart Clinic',
    category: 'Cardiology',
    address: '78, Viman Nagar Road',
    locality: 'Viman Nagar',
    city: 'Pune',
    state: 'Maharashtra',
    services: ['Cardiology Consultation', 'ECG', 'Echocardiogram', 'Stress Test'],
    consultationFee: 800,
    phone: '+91-20-78901234',
    rating: 4.7,
    ratingCount: 112,
    isActive: true,
  },
  {
    name: 'Mumbai Dental Studio',
    category: 'Dental',
    address: '101, Linking Road, Bandra',
    locality: 'Bandra',
    city: 'Mumbai',
    state: 'Maharashtra',
    services: ['Dental Consultation', 'Teeth Whitening', 'Implants', 'Smile Design'],
    consultationFee: 500,
    phone: '+91-22-11223344',
    rating: 4.6,
    ratingCount: 178,
    isActive: true,
  },
  {
    name: 'Andheri General Medicine',
    category: 'General Medicine',
    address: '15, Andheri West',
    locality: 'Andheri',
    city: 'Mumbai',
    state: 'Maharashtra',
    services: ['General Consultation', 'Thyroid Management', 'Blood Pressure', 'Preventive Care'],
    consultationFee: 300,
    phone: '+91-22-22334455',
    rating: 4.2,
    ratingCount: 145,
    isActive: true,
  },
  {
    name: 'Powai Skin Clinic',
    category: 'Dermatology',
    address: '7, Hiranandani, Powai',
    locality: 'Powai',
    city: 'Mumbai',
    state: 'Maharashtra',
    services: ['Skin Consultation', 'Pigmentation Treatment', 'Anti-Aging', 'PRP Therapy'],
    consultationFee: 700,
    phone: '+91-22-33445566',
    rating: 4.5,
    ratingCount: 92,
    isActive: true,
  },
];

async function seed(): Promise<void> {
  if (!MONGODB_URI) {
    console.error('MONGODB_URI not set in .env');
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const { Clinic } = await import('../models/Clinic');

    for (const clinic of clinicsData) {
      await Clinic.findOneAndUpdate(
        { name: clinic.name, city: clinic.city },
        clinic,
        { upsert: true, new: true }
      );
    }

    console.log(`Seeded ${clinicsData.length} clinics successfully`);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}

seed();
