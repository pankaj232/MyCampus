const User = require('../models/User');
const Campaign = require('../models/Campaign');

const migrateCampaignStatuses = async () => {
  const result = await Campaign.updateMany(
    { status: 'approved' },
    { $set: { status: 'active' } }
  );
  if (result.modifiedCount > 0) {
    console.log(`Migrated ${result.modifiedCount} campaign(s) from approved to active`);
  }
};

const seedAdmin = async () => {
  const exists = await User.findOne({ email: 'admin@mycampus.edu' });
  if (exists) return;

  await User.create({
    name: 'Campus Admin',
    email: 'admin@mycampus.edu',
    password: 'admin123',
    department: 'Administration',
    year: 1,
    role: 'admin',
  });

  console.log('Default admin seeded: admin@mycampus.edu / admin123');
};

module.exports = { seedAdmin, migrateCampaignStatuses };
