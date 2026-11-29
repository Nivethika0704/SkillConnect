const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { CATEGORIES, SAMPLE_USERS, SAMPLE_WORKERS } = require('./sampleData');
const { estimateServiceCost } = require('../utils/pricingEngine');

function newId() {
  return crypto.randomBytes(12).toString('hex');
}

const demoStore = {
  initialized: false,
  users: [],
  workerProfiles: [],
  categories: [],
  bookings: [],
  reviews: [],
  notifications: [],
  complaints: [],
  messages: [],
};

function initDemoStore() {
  if (demoStore.initialized) return;

  const passwordHash = bcrypt.hashSync('Password123!', 10);
  const userIdByKey = {};
  const workerIdByKey = {};

  demoStore.categories = CATEGORIES.map((c, idx) => ({
    _id: newId(),
    ...c,
    createdAt: new Date(Date.now() - (20 - idx) * 86400000).toISOString(),
  }));

  demoStore.users = SAMPLE_USERS.map((u) => {
    const _id = newId();
    userIdByKey[u.key] = _id;
    return {
      _id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      password: passwordHash,
      role: u.role,
      profileImage: u.profileImage,
      address: u.address,
      location: u.location,
      createdAt: new Date(Date.now() - 15 * 86400000).toISOString(),
    };
  });

  demoStore.workerProfiles = SAMPLE_WORKERS.map((w) => {
    const userId = newId();
    const workerId = newId();
    userIdByKey[w.key] = userId;
    workerIdByKey[w.key] = workerId;

    demoStore.users.push({
      _id: userId,
      name: w.name,
      email: w.email,
      phone: w.phone,
      password: passwordHash,
      role: 'worker',
      profileImage: w.profileImage,
      address: `${w.location.area}, Chennai`,
      location: w.location,
      createdAt: new Date(Date.now() - 14 * 86400000).toISOString(),
    });

    return {
      _id: workerId,
      userId,
      profession: w.profession,
      category: w.category,
      skills: w.skills,
      experience: w.experience,
      description: w.description,
      profileImage: w.profileImage,
      location: w.location,
      availability: w.availability,
      verificationStatus: w.verificationStatus,
      priceRange: w.priceRange,
      workingHours: w.workingHours,
      averageRating: w.averageRating,
      totalReviews: w.totalReviews,
      createdAt: new Date(Date.now() - 14 * 86400000).toISOString(),
    };
  });

  const today = new Date();
  const fmtDate = (offsetDays) => new Date(today.getTime() + offsetDays * 86400000).toISOString().split('T')[0];

  const sampleBookingsSeed = [
    { code: 'SC-1001', cust: 'cust1', worker: 'w1', category: 'Plumbing', problem: 'Water leakage in kitchen pipe under the sink.', date: fmtDate(-4), time: '10:30 AM', address: '14, Usman Road, T. Nagar, Chennai 600017', status: 'Completed', finalQuotation: 650, reviewed: true },
    { code: 'SC-1002', cust: 'cust2', worker: 'w1', category: 'Plumbing', problem: 'Bathroom tap dripping continuously and needs washer replacement.', date: fmtDate(-2), time: '02:00 PM', address: '22, 2nd Main Road, Adyar, Chennai 600020', status: 'Completed', finalQuotation: 500, reviewed: true },
    { code: 'SC-1003', cust: 'cust1', worker: 'w2', category: 'Electrical', problem: 'Bedroom MCB trips whenever AC and geyser run together.', date: fmtDate(0), time: '11:00 AM', address: '14, Usman Road, T. Nagar, Chennai 600017', status: 'Worker On The Way', finalQuotation: null, reviewed: false },
    { code: 'SC-1004', cust: 'cust3', worker: 'w4', category: 'AC Repair', problem: 'Split AC cooling is low and indoor unit needs foam-jet service.', date: fmtDate(0), time: '04:00 PM', address: '8, Shanthi Colony, Anna Nagar, Chennai 600040', status: 'Service In Progress', finalQuotation: 850, reviewed: false },
    { code: 'SC-1005', cust: 'cust4', worker: 'w3', category: 'Carpentry', problem: 'Main door latch is loose and wardrobe hinge broke.', date: fmtDate(1), time: '10:00 AM', address: '45, Luz Church Road, Mylapore, Chennai 600004', status: 'Booking Confirmed', finalQuotation: null, reviewed: false },
    { code: 'SC-1006', cust: 'cust1', worker: 'w7', category: 'Computer Repair', problem: 'Laptop overheating and running slow; needs thermal paste and SSD check.', date: fmtDate(1), time: '05:30 PM', address: '14, Usman Road, T. Nagar, Chennai 600017', status: 'Pending', finalQuotation: null, reviewed: false },
    { code: 'SC-1007', cust: 'cust5', worker: 'w1', category: 'Plumbing', problem: 'Overhead water tank overflow valve stuck.', date: fmtDate(0), time: '06:00 PM', address: '19, 100 Feet Bypass Road, Velachery, Chennai 600042', status: 'Pending', finalQuotation: null, reviewed: false },
    { code: 'SC-1008', cust: 'cust2', worker: 'w8', category: 'Cleaning', problem: 'Kitchen chimney & stove deep degreasing service.', date: fmtDate(-1), time: '09:30 AM', address: '22, 2nd Main Road, Adyar, Chennai 600020', status: 'Cancelled', finalQuotation: null, reviewed: false },
  ];

  demoStore.bookings = sampleBookingsSeed.map((b, i) => {
    const workerProfile = demoStore.workerProfiles.find((wp) => wp._id === workerIdByKey[b.worker]);
    return {
      _id: newId(),
      bookingCode: b.code,
      customerId: userIdByKey[b.cust],
      workerId: workerIdByKey[b.worker],
      serviceCategory: b.category,
      problemDescription: b.problem,
      uploadedImages: [],
      estimatedCost: estimateServiceCost(b.category, b.problem, workerProfile?.priceRange),
      finalQuotation: b.finalQuotation,
      preferredDate: b.date,
      preferredTime: b.time,
      address: b.address,
      status: b.status,
      reviewed: b.reviewed,
      createdAt: new Date(Date.now() - (8 - i) * 43200000).toISOString(),
    };
  });

  demoStore.reviews = [
    { _id: newId(), customerId: userIdByKey.cust1, workerId: workerIdByKey.w1, bookingId: demoStore.bookings[0]._id, rating: 5, comment: 'Ravi arrived on time in T. Nagar, fixed the kitchen sink leak cleanly, and charged fairly.', createdAt: new Date(Date.now() - 3 * 86400000).toISOString() },
    { _id: newId(), customerId: userIdByKey.cust2, workerId: workerIdByKey.w1, bookingId: demoStore.bookings[1]._id, rating: 5, comment: 'Very polite and explained the washer issue clearly. Highly recommended!', createdAt: new Date(Date.now() - 2 * 86400000).toISOString() },
  ];

  demoStore.notifications = [
    { _id: newId(), userId: userIdByKey.cust1, title: 'Worker On The Way', message: 'Arjun (Electrician) is on the way for booking SC-1003.', type: 'booking', readStatus: false, relatedBookingId: demoStore.bookings[2]._id, createdAt: new Date(Date.now() - 1800000).toISOString() },
    { _id: newId(), userId: userIdByKey.cust1, title: 'Service Completed', message: 'Ravi Kumar completed booking SC-1001. Thank you for rating!', type: 'booking', readStatus: true, relatedBookingId: demoStore.bookings[0]._id, createdAt: new Date(Date.now() - 3 * 86400000).toISOString() },
    { _id: newId(), userId: userIdByKey.w1, title: 'New Booking Request', message: 'Divya Venkatesh requested Plumbing service (SC-1007) in Velachery.', type: 'booking', readStatus: false, relatedBookingId: demoStore.bookings[6]._id, createdAt: new Date(Date.now() - 3600000).toISOString() },
  ];

  demoStore.complaints = [
    { _id: newId(), userId: userIdByKey.cust2, bookingId: demoStore.bookings[7]._id, workerId: workerIdByKey.w8, subject: 'Reschedule timing inquiry', description: 'Had to cancel morning slot due to apartment water shutdown. Requesting priority rebooking.', status: 'In Review', adminNotes: 'Customer contacted for evening slot.', createdAt: new Date(Date.now() - 86400000).toISOString() },
  ];

  demoStore.messages = [
    { _id: newId(), senderId: userIdByKey.cust1, receiverId: userIdByKey.w1, bookingId: demoStore.bookings[0]._id, text: 'Hi Ravi, please bring plumbing tape for the kitchen sink pipe.', createdAt: new Date(Date.now() - 4 * 86400000).toISOString() },
    { _id: newId(), senderId: userIdByKey.w1, receiverId: userIdByKey.cust1, bookingId: demoStore.bookings[0]._id, text: 'Sure Ananya! I carry sealant, washers, and PTFE tape. Reaching by 10:30 AM.', createdAt: new Date(Date.now() - 4 * 86400000 + 600000).toISOString() },
    { _id: newId(), senderId: userIdByKey.w2, receiverId: userIdByKey.cust1, bookingId: demoStore.bookings[2]._id, text: 'Hi Ananya, I am on the way to T. Nagar for your MCB check. Will reach in 15 mins.', createdAt: new Date(Date.now() - 1200000).toISOString() },
  ];

  demoStore.initialized = true;
}

module.exports = { demoStore, initDemoStore, newId };

