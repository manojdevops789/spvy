const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files
app.use(express.static('.'));

// Database connection with fallback
const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/sophrion-onboarding';
    
    if (mongoUri.includes('mongodb://localhost:27017')) {
      await mongoose.connect(mongoUri);
      console.log('✅ Connected to local MongoDB');
    } else if (process.env.MONGODB_URI && !process.env.MONGODB_URI.includes('mongodb+srv://username:password')) {
      await mongoose.connect(process.env.MONGODB_URI);
      console.log('✅ Connected to MongoDB Atlas');
    } else {
      console.log('⚠️  MongoDB not configured - using fallback storage');
      console.log('📝 To set up MongoDB:');
      console.log('   Local: Install MongoDB locally');
      console.log('   Cloud: Go to https://cloud.mongodb.com/');
    }
  } catch (err) {
    console.log('⚠️  MongoDB connection failed - using fallback storage');
    console.log('📝 MongoDB Error:', err.message);
    console.log('💡 Make sure MongoDB is running locally or set up MongoDB Atlas');
  }
};

connectDB();

// Set Cloudinary credentials if not in environment
if (!process.env.CLOUDINARY_CLOUD_NAME) {
  process.env.CLOUDINARY_CLOUD_NAME = 'dk6iwkjxe';
  process.env.CLOUDINARY_API_KEY = '737416847293354';
  process.env.CLOUDINARY_API_SECRET = 'LQn-C_mMbx1yKKv4deuZe7jDVjk';
}

// Routes
app.use('/api/submissions', require('./routes/submissions'));
app.use('/api/upload', require('./routes/upload'));
app.use('/api/admin', require('./routes/admin'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Serve the main application
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html');
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});
