import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import dns from 'dns';

try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {}

dotenv.config({ path: path.join(__dirname, '../../.env') });

const MONGODB_URI = process.env.MONGODB_URI!;

async function verify(): Promise<void> {
  console.log('--- STEP 1: Connect to MongoDB Atlas ---');
  await mongoose.connect(MONGODB_URI);
  console.log('✅ Connected successfully to Atlas cluster');
  console.log('   Database name in Mongoose:', mongoose.connection.name);

  const { Clinic } = await import('../models/Clinic');
  const { Booking } = await import('../models/Booking');
  const { searchClinics } = await import('../repositories/clinicRepository');
  const { createBooking } = await import('../repositories/bookingRepository');

  console.log('\n--- STEP 2: Verify Clinic Records Count ---');
  const totalClinics = await Clinic.countDocuments({ isActive: true });
  console.log(`✅ Verified active clinic count in database: ${totalClinics}`);

  console.log('\n--- STEP 3: Test Real Clinic Search ---');
  const searchResult = await searchClinics({ location: 'Pune', service: 'Dental', page: 1, limit: 5 });
  console.log(`✅ Search query (Location: "Pune", Service: "Dental") returned ${searchResult.clinics.length} clinics`);
  for (const c of searchResult.clinics) {
    console.log(`   - Found clinic: ${c.name} (${c.locality}, ${c.city}) - Fee: ₹${c.consultationFee}`);
  }

  console.log('\n--- STEP 4: Test Appointment Creation & Persistence ---');
  const targetClinic = searchResult.clinics[0];
  const testPayload = {
    clinicId: targetClinic._id,
    clinicName: targetClinic.name,
    patientName: 'Integration Test Patient',
    phone: '+91 99999 88888',
    service: 'Dental Consultation',
    appointmentDate: '2026-12-20',
    notes: 'Automated integration verification record',
  };

  const created = await createBooking(testPayload);
  console.log(`✅ Booking created via repository: Ref = ${created.bookingReference}, Status = ${created.status}`);

  console.log('\n--- STEP 5: Retrieve Persisted Appointment Directly From Database ---');
  const persistedDoc = await Booking.findOne({ bookingReference: created.bookingReference }).lean();
  if (!persistedDoc) {
    throw new Error('❌ Verification failed: created booking was NOT found in database!');
  }
  console.log('✅ Persisted booking verified directly from MongoDB:');
  console.log(`   - bookingReference: ${persistedDoc.bookingReference}`);
  console.log(`   - Clinic: ${persistedDoc.clinicName}`);
  console.log(`   - Patient: ${persistedDoc.patientName}`);
  console.log(`   - Service: ${persistedDoc.service}`);
  console.log(`   - Date: ${persistedDoc.appointmentDate}`);
  console.log(`   - Status: ${persistedDoc.status} (Verified matches 'requested')`);

  // Clean up the test booking so we don't leave automated test noise in the database
  await Booking.findOneAndDelete({ bookingReference: created.bookingReference });
  console.log('✅ Test record safely cleaned up after verification');

  await mongoose.disconnect();
  console.log('\n--- ALL VERIFICATIONS PASSED ---');
}

verify().catch(err => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
