require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const { seedAdmin, migrateCampaignStatuses } = require('./utils/seedData');
const { processExpiredCampaigns } = require('./utils/completeCampaign');
const validateCloudinary = require('./utils/validateCloudinary');

const authRoutes = require('./routes/authRoutes');
const eventRoutes = require('./routes/eventRoutes');
const campaignRoutes = require('./routes/campaignRoutes');
const adminRoutes = require('./routes/adminRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const startServer = async () => {
  await connectDB();
  await migrateCampaignStatuses();
  await seedAdmin();
  await validateCloudinary();

  const app = express();

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        const allowed = process.env.CLIENT_URL;
        if (allowed && origin === allowed) return callback(null, true);
        if (/^http:\/\/localhost:\d+$/.test(origin)) return callback(null, true);
        callback(new Error('Not allowed by CORS'));
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.get('/api/health', (req, res) => {
    res.json({ success: true, message: 'MyCampus API is running' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/events', eventRoutes);
  app.use('/api/campaigns', campaignRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/dashboard', dashboardRoutes);

  app.use(errorHandler);

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });

  const runCampaignExpiryCheck = async () => {
    try {
      const count = await processExpiredCampaigns();
      if (count > 0) {
        console.log(`Auto-completed ${count} expired campaign(s)`);
      }
    } catch (error) {
      console.error(`Campaign expiry check failed: ${error.message}`);
    }
  };

  runCampaignExpiryCheck();
  setInterval(runCampaignExpiryCheck, 60 * 60 * 1000);
};

startServer().catch((error) => {
  console.error(`Failed to start server: ${error.message}`);
  process.exit(1);
});
