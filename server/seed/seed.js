require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');
const WorkerProfile = require('../models/WorkerProfile');
const ServiceCategory = require('../models/ServiceCategory');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const Notification = require('../models/Notification');
const Complaint = require('../models/Complaint');
const Message = require('../models/Message');
const { CATEGORIES, SAMPLE_USERS, SAMPLE_WORKERS } = require('./sampleData');
const { estimateServiceCost } = require('../utils/pricingEngine');

async function seedMongoDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error('Please set MONGO_URI in server/.env before running npm run seed.');
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log('Connected to MongoDB for seeding...');

  await Promise.all([
    User.deleteMany({}),
    WorkerProfile.deleteMany({}),
    ServiceCategory.deleteMany({}),
    Booking.deleteMany({}),
    Review.deleteMany({}),
    Notification.deleteMany({}),
    Complaint.deleteMany({}),
    Message.deleteMany({}),
  ]);

  const passwordHash = await bcrypt.hash('Password123!', 10);
  await ServiceCategory.insertMany(CATEGORIES);

  const userMap = {};
  for (const u of SAMPLE_USERS) {
    userMap[u.key] = await User.create({
      name: u.name, email: u.email, phone: u.phone, password: passwordHash, role: u.role,
      profileImage: u.profileImage, address: u.address, location: u.location,
    });
  }

  const workerMap = {};
  for (const w of SAMPLE_WORKERS) {
    const wUser = await User.create({
      name: w.name, email: w.email, phone: w.phone, password: passwordHash, role: 'worker',
      profileImage: w.profileImage, address: `${w.location.area}, Chennai`, location: w.location,
    });
    userMap[w.key] = wUser;
    workerMap[w.key] = await WorkerProfile.create({
      userId: wUser._id, profession: w.profession, category: w.category, skills: w.skills,
      experience: w.experience, description: w.description, profileImage: w.profileImage,
      location: w.location, availability: w.availability, verificationStatus: w.verificationStatus,
      priceRange: w.priceRange, workingHours: w.workingHours, averageRating: w.averageRating, totalReviews: w.totalReviews,
    });
  }

  const today = new Date();
  const fmtDate = (offset) => new Date(today.getTime() + offset * 86400000).toISOString().split('T')[0];
  const bookingsInput = [
    { code: 'SC-1001', cust: 'cust1', worker: 'w1', category: 'Plumbing', problem: 'Water leakage in kitchen pipe under the sink.', date: fmtDate(-4), time: '10:30 AM', status: 'Completed', finalQuotation: 650, reviewed: true },
    { code: 'SC-1002', cust: 'cust2', worker: 'w1', category: 'Plumbing', problem: 'Bathroom tap dripping continuously.', date: fmtDate(-2), time: '02:00 PM', status: 'Completed', finalQuotation: 500, reviewed: true },
    { code: 'SC-1003', cust: 'cust1', worker: 'w2', category: 'Electrical', problem: 'Bedroom MCB trips whenever AC and geyser run together.', date: fmtDate(0), time: '11:00 AM', status: 'Worker On The Way', finalQuotation: null, reviewed: false },
    { code: 'SC-1004', cust: 'cust3', worker: 'w4', category: 'AC Repair', problem: 'Split AC cooling is low and needs foam-jet service.', date: fmtDate(0), time: '04:00 PM', status: 'Service In Progress', finalQuotation: 850, reviewed: false },
    { code: 'SC-1005', cust: 'cust4', worker: 'w3', category: 'Carpentry', problem: 'Main door latch is loose and wardrobe hinge broke.', date: fmtDate(1), time: '10:00 AM', status: 'Booking Confirmed', finalQuotation: null, reviewed: false },
    { code: 'SC-1006', cust: 'cust1', worker: 'w7', category: 'Computer Repair', problem: 'Laptop overheating and running slow.', date: fmtDate(1), time: '05:30 PM', status: 'Pending', finalQuotation: null, reviewed: false },
    { code: 'SC-1007', cust: 'cust5', worker: 'w1', category: 'Plumbing', problem: 'Overhead water tank overflow valve stuck.', date: fmtDate(0), time: '06:00 PM', status: 'Pending', finalQuotation: null, reviewed: false },
    { code: 'SC-1008', cust: 'cust2', worker: 'w8', category: 'Cleaning', problem: 'Kitchen chimney & stove deep degreasing service.', date: fmtDate(-1), time: '09:30 AM', status: 'Cancelled', finalQuotation: null, reviewed: false },
  ];

  const createdBookings = [];
  for (const b of bookingsInput) {
    const wp = workerMap[b.worker];
    createdBookings.push(await Booking.create({
      bookingCode: b.code, customerId: userMap[b.cust]._id, workerId: wp._id, serviceCategory: b.category,
      problemDescription: b.problem, estimatedCost: estimateServiceCost(b.category, b.problem, wp.priceRange),
      finalQuotation: b.finalQuotation, preferredDate: b.date, preferredTime: b.time,
      address: userMap[b.cust].address, status: b.status, reviewed: b.reviewed,
    }));
  }

  await Review.create([
    { customerId: userMap.cust1._id, workerId: workerMap.w1._id, bookingId: createdBookings[0]._id, rating: 5, comment: 'Ravi arrived on time in T. Nagar, fixed the kitchen sink leak cleanly, and charged fairly.' },
    { customerId: userMap.cust2._id, workerId: workerMap.w1._id, bookingId: createdBookings[1]._id, rating: 5, comment: 'Very polite and explained the washer issue clearly. Highly recommended!' },
  ]);

  await Notification.create([
    { userId: userMap.cust1._id, title: 'Worker On The Way', message: 'Arjun (Electrician) is on the way for booking SC-1003.', readStatus: false, relatedBookingId: createdBookings[2]._id },
    { userId: userMap.w1._id, title: 'New Booking Request', message: 'Divya Venkatesh requested Plumbing service (SC-1007) in Velachery.', readStatus: false, relatedBookingId: createdBookings[6]._id },
  ]);

  await Complaint.create({
    userId: userMap.cust2._id, bookingId: createdBookings[7]._id, workerId: workerMap.w8._id,
    subject: 'Reschedule timing inquiry', description: 'Had to cancel morning slot due to apartment water shutdown.', status: 'In Review', adminNotes: 'Customer contacted for evening slot.',
  });

  await Message.create([
    { senderId: userMap.cust1._id, receiverId: userMap.w1._id, bookingId: createdBookings[0]._id, text: 'Hi Ravi, please bring plumbing tape for the kitchen sink pipe.' },
    { senderId: userMap.w1._id, receiverId: userMap.cust1._id, bookingId: createdBookings[0]._id, text: 'Sure Ananya! I carry sealant, washers, and PTFE tape. Reaching by 10:30 AM.' },
  ]);

  console.log('Seed completed successfully! Default password: Password123!');
  await mongoose.disconnect();
}

seedMongoDB().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});

