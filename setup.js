#!/usr/bin/env node

// Setup script for Sophrion Onboarding System
console.log('🚀 Setting up Sophrion Onboarding System...\n');

// Check if .env file exists
const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '.env');
const envExamplePath = path.join(__dirname, 'env.example');

if (!fs.existsSync(envPath)) {
  console.log('📝 Creating .env file...');
  
  const envContent = `# Database Configuration
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/sophrion-onboarding?retryWrites=true&w=majority

# Cloudinary Configuration (already configured)
CLOUDINARY_CLOUD_NAME=dk6iwkjxe
CLOUDINARY_API_KEY=737416847293354
CLOUDINARY_API_SECRET=LQn-C_mMbx1yKKv4deuZe7jDVjk

# JWT Secret (for admin authentication)
JWT_SECRET=your-super-secret-jwt-key-here-change-this-in-production

# Server Configuration
PORT=3000
NODE_ENV=development

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
`;

  fs.writeFileSync(envPath, envContent);
  console.log('✅ .env file created with your Cloudinary credentials!');
} else {
  console.log('✅ .env file already exists');
}

console.log('\n📋 Next Steps:');
console.log('1. Set up MongoDB Atlas:');
console.log('   - Go to https://cloud.mongodb.com/');
console.log('   - Create a free cluster');
console.log('   - Get your connection string');
console.log('   - Update MONGODB_URI in .env file');

console.log('\n2. Install dependencies:');
console.log('   npm install');

console.log('\n3. Start the application:');
console.log('   npm run dev');

console.log('\n4. Open your browser:');
console.log('   http://localhost:3000');

console.log('\n🎉 Your Cloudinary credentials are already configured!');
console.log('   Cloud Name: dk6iwkjxe');
console.log('   API Key: 737416847293354');
console.log('   Secret: LQn-C_mMbx1yKKv4deuZe7jDVjk');

console.log('\n📚 For deployment instructions, see deploy.md');
console.log('📖 For complete setup guide, see README.md');
