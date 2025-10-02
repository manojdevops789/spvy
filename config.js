// Configuration file with your Cloudinary credentials
// Copy these values to your .env file

module.exports = {
  // Cloudinary Configuration
  cloudinary: {
    cloud_name: 'dk6iwkjxe',
    api_key: '737416847293354',
    api_secret: 'LQn-C_mMbx1yKKv4deuZe7jDVjk'
  },
  
  // Database Configuration (you need to set this up)
  database: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/sophrion-onboarding'
  },
  
  // JWT Configuration
  jwt: {
    secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-here-change-this-in-production'
  },
  
  // Server Configuration
  server: {
    port: process.env.PORT || 3000,
    nodeEnv: process.env.NODE_ENV || 'development'
  }
};
