# Sophrion Intern Onboarding System

A comprehensive cloud-based intern onboarding application with file upload capabilities, built with Node.js, Express, MongoDB, and Cloudinary.

## Features

- **Multi-step Onboarding Form**: Interactive form with validation and step-by-step navigation
- **Document Upload**: Direct file upload to cloud storage with preview functionality
- **Admin Dashboard**: Complete management interface for reviewing and managing applications
- **Cloud Database**: MongoDB Atlas integration for persistent data storage
- **File Storage**: Cloudinary integration for secure file uploads and management
- **Authentication**: JWT-based admin authentication system
- **Responsive Design**: Modern UI with cosmic theme

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database (MongoDB Atlas)
- **Mongoose** - ODM for MongoDB
- **Cloudinary** - File storage and management
- **JWT** - Authentication
- **Multer** - File upload handling

### Frontend
- **Vanilla JavaScript** - Client-side logic
- **HTML5** - Markup
- **CSS3** - Styling with modern features
- **Fetch API** - HTTP requests

## Setup Instructions

### 1. Prerequisites
- Node.js (v14 or higher)
- MongoDB Atlas account
- Cloudinary account

### 2. Installation

```bash
# Clone the repository
git clone <repository-url>
cd sophrion-onboarding-main

# Install dependencies
npm install
```

### 3. Environment Configuration

Create a `.env` file in the root directory:

```env
# Database Configuration
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/sophrion-onboarding?retryWrites=true&w=majority

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key-here

# Server Configuration
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### 4. Database Setup

1. Create a MongoDB Atlas cluster
2. Get your connection string
3. Update the `MONGODB_URI` in your `.env` file

### 5. Cloudinary Setup

1. Sign up for Cloudinary account
2. Get your cloud name, API key, and API secret
3. Update the Cloudinary configuration in your `.env` file

### 6. Running the Application

```bash
# Development mode
npm run dev

# Production mode
npm start
```

The application will be available at `http://localhost:3000`

## API Endpoints

### Submissions
- `GET /api/submissions` - Get all submissions (with pagination)
- `GET /api/submissions/:id` - Get single submission
- `POST /api/submissions` - Create new submission
- `PUT /api/submissions/:id/status` - Update submission status
- `PUT /api/submissions/:id` - Update submission
- `DELETE /api/submissions/:id` - Delete submission
- `GET /api/submissions/stats/overview` - Get statistics

### File Upload
- `POST /api/upload/single` - Upload single file
- `POST /api/upload/multiple` - Upload multiple files
- `DELETE /api/upload/:publicId` - Delete file
- `GET /api/upload/info/:publicId` - Get file info

### Admin
- `POST /api/admin/login` - Admin login
- `GET /api/admin/profile` - Get admin profile
- `PUT /api/admin/change-password` - Change password
- `POST /api/admin/logout` - Logout

## Default Admin Credentials

- **Email**: admin@sophrion.com
- **Password**: admin123

⚠️ **Important**: Change these credentials in production!

## File Upload Features

- **Supported Formats**: Images (JPG, PNG) and Documents (PDF, DOC, DOCX)
- **File Size Limit**: 10MB per file
- **Cloud Storage**: Files are stored securely on Cloudinary
- **Automatic Optimization**: Images are automatically optimized
- **Direct Upload**: Files are uploaded directly to cloud storage

## Deployment Options

### Option 1: Heroku
1. Create a Heroku app
2. Set environment variables in Heroku dashboard
3. Deploy using Git

### Option 2: Vercel
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically

### Option 3: Railway
1. Connect your GitHub repository to Railway
2. Set environment variables in Railway dashboard
3. Deploy automatically

## Security Features

- **Helmet.js** - Security headers
- **CORS** - Cross-origin resource sharing
- **Rate Limiting** - API rate limiting
- **Input Validation** - Server-side validation
- **File Type Validation** - Secure file uploads
- **JWT Authentication** - Secure admin access

## File Structure

```
sophrion-onboarding-main/
├── server.js              # Main server file
├── package.json           # Dependencies and scripts
├── models/
│   └── Submission.js      # MongoDB schema
├── routes/
│   ├── submissions.js     # Submission API routes
│   ├── upload.js          # File upload routes
│   └── admin.js           # Admin authentication routes
├── js/
│   └── api.js             # Frontend API client
├── index.html             # Main HTML file
├── app.js                 # Frontend JavaScript
├── style.css              # CSS styles
└── README.md              # This file
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For support, email support@sophrion.com or create an issue in the repository.

---

**Developed by Sophrion & Vynedam**  
*Hyderabad, India*
