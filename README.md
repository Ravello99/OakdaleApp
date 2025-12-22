# Construction Management iOS App

A comprehensive construction management mobile application built with **Expo (React Native)**, **FastAPI**, and **MongoDB**. This app helps construction companies manage workers, track time, monitor safety documentation, and communicate through site-specific announcements.

## 🎯 Features

### 👷 Worker Features
- **Clock In/Out System**
  - GPS location tracking for clock in/out
  - Site selection from assigned sites
  - Real-time clock status tracking
  - View personal timesheet history

- **Safety Documentation**
  - Take photos directly from camera
  - Upload photos from gallery
  - Upload PDF documents
  - Track document review status (pending/approved/rejected)

- **Announcements**
  - View site-specific announcements
  - Real-time updates from managers

- **Dashboard**
  - Overview of current clock status
  - Recent activity summary
  - Quick access to all features

### 👨‍💼 Manager Features
- **Worker Management**
  - Add/edit/delete workers
  - Assign workers to specific sites
  - Manage worker credentials

- **Site Management**
  - Create and manage construction sites
  - Track active sites

- **Timesheet Reports**
  - View all worker clock records
  - Filter by site and date range
  - **Export Excel reports** with detailed timesheet data
  - Track total hours worked

- **Safety Documentation Review**
  - Review worker-submitted safety documents
  - Approve or reject submissions
  - View document previews
  - Filter by site and status

- **Announcements Management**
  - Create site-specific announcements
  - Edit and delete announcements
  - Broadcast updates to workers

- **Dashboard Analytics**
  - Total workers and sites
  - Currently clocked-in workers
  - Pending safety document reviews
  - Today's activity summary

## 🏗️ Tech Stack

### Frontend (Mobile)
- **Expo** - React Native framework
- **Expo Router** - File-based navigation
- **TypeScript** - Type safety
- **Zustand** - State management
- **Axios** - API requests
- **React Native Components**:
  - expo-location (GPS tracking)
  - expo-camera (Photo capture)
  - expo-image-picker (Gallery access)
  - expo-document-picker (PDF uploads)
  - date-fns (Date formatting)

### Backend
- **FastAPI** - Python web framework
- **MongoDB** - NoSQL database (Motor async driver)
- **JWT** - Authentication
- **BCrypt** - Password hashing
- **OpenPyXL** - Excel report generation

## 📱 Screenshots & Navigation

### Worker App Flow
```
Login → Worker Dashboard → Clock In/Out / Safety Docs / Announcements / Profile
```

### Manager App Flow
```
Login → Manager Dashboard → Workers / Timesheets / Safety Review / Announcements
```

## 🚀 Getting Started

### Default Credentials
**Manager Account:**
- Email: `manager@construction.com`
- Password: `manager123`

**Worker Accounts:**
Workers are created by managers through the app.

### Installation

1. **Clone the repository**
```bash
cd /app
```

2. **Install dependencies**

Backend:
```bash
cd backend
pip install -r requirements.txt
```

Frontend:
```bash
cd frontend
yarn install
```

3. **Start the services**
```bash
# Backend
cd backend
uvicorn server:app --reload --host 0.0.0.0 --port 8001

# Frontend
cd frontend
expo start
```

## 📡 API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Users (Manager only)
- `GET /api/users` - List all workers
- `POST /api/users` - Create worker
- `PUT /api/users/{id}` - Update worker
- `DELETE /api/users/{id}` - Delete worker

### Sites
- `GET /api/sites` - List sites
- `POST /api/sites` - Create site
- `PUT /api/sites/{id}` - Update site
- `DELETE /api/sites/{id}` - Delete site

### Clock Records
- `POST /api/clock/in` - Clock in
- `POST /api/clock/out` - Clock out
- `GET /api/clock/active` - Get active record
- `GET /api/clock/my-records` - Worker's records
- `GET /api/clock/records` - All records (Manager)

### Safety Documents
- `POST /api/safety/upload` - Upload document
- `GET /api/safety/my-documents` - Worker's documents
- `GET /api/safety/documents` - All documents (Manager)
- `PUT /api/safety/{id}/review` - Review document

### Announcements
- `GET /api/announcements` - List announcements
- `POST /api/announcements` - Create announcement
- `PUT /api/announcements/{id}` - Update announcement
- `DELETE /api/announcements/{id}` - Delete announcement

### Reports
- `GET /api/reports/timesheet` - Download Excel timesheet
- `GET /api/reports/dashboard` - Dashboard statistics

## 🗄️ Database Schema

### Collections

**users**
```javascript
{
  _id: ObjectId,
  email: String,
  password: String (hashed),
  name: String,
  role: String, // "worker" or "manager"
  assigned_sites: [String], // Array of site IDs
  created_at: DateTime
}
```

**sites**
```javascript
{
  _id: ObjectId,
  name: String,
  address: String,
  location: {
    latitude: Number,
    longitude: Number
  },
  status: String, // "active" or "inactive"
  created_at: DateTime
}
```

**clock_records**
```javascript
{
  _id: ObjectId,
  user_id: String,
  user_name: String,
  site_id: String,
  site_name: String,
  clock_in: DateTime,
  clock_in_location: {
    latitude: Number,
    longitude: Number
  },
  clock_out: DateTime,
  clock_out_location: {
    latitude: Number,
    longitude: Number
  },
  total_hours: Number,
  status: String // "clocked_in" or "clocked_out"
}
```

**safety_documents**
```javascript
{
  _id: ObjectId,
  user_id: String,
  user_name: String,
  site_id: String,
  site_name: String,
  document_type: String, // "photo" or "pdf"
  file_data: String, // base64 encoded
  file_name: String,
  description: String,
  status: String, // "pending", "approved", or "rejected"
  reviewed_by: String,
  reviewed_at: DateTime,
  created_at: DateTime
}
```

**announcements**
```javascript
{
  _id: ObjectId,
  site_id: String,
  site_name: String,
  title: String,
  content: String,
  created_by: String,
  created_by_name: String,
  created_at: DateTime,
  updated_at: DateTime
}
```

## 🔐 Security Features

- JWT token-based authentication
- BCrypt password hashing
- Role-based access control (Worker/Manager)
- Protected API routes with authentication middleware
- Site-specific data access for workers

## 📊 Key Features Details

### GPS Location Tracking
- Captures exact GPS coordinates during clock in/out
- Verifies workers are at the correct site
- Stores location data for audit trails

### Safety Documentation
- Supports both photos and PDFs
- Base64 encoding for cross-platform compatibility
- Three-stage review process (pending → approved/rejected)
- Manager can review and approve/reject documents

### Excel Report Generation
- Comprehensive timesheet reports
- Includes worker name, site, clock in/out times, total hours
- GPS location data for verification
- Filtered by site and date range
- Professional formatting with headers and styling

### Real-time Updates
- Pull-to-refresh on all list screens
- Automatic data reloading after actions
- Live status updates

## 📱 Mobile-Specific Features

- **Native Permissions**: Camera, Location, Photo Library
- **Responsive Design**: Works on all iOS devices
- **Touch Optimized**: Minimum 44pt touch targets
- **Safe Area Support**: Proper handling of notches and home indicators
- **Platform-Specific Code**: iOS and Android optimizations
- **Keyboard Handling**: KeyboardAvoidingView for all input screens

## 🎨 Design System

### Colors
- Primary: `#FF6B35` (Orange)
- Success: `#4CAF50` (Green)
- Error: `#F44336` (Red)
- Warning: `#FF9800` (Orange)
- Info: `#2196F3` (Blue)

### Typography
- Headings: Bold, 20-28px
- Body: Regular, 14-16px
- Captions: 12px

## 🔄 Future Enhancements

- [ ] Push notifications for announcements
- [ ] Offline mode support
- [ ] Advanced analytics and reporting
- [ ] Geofencing for automatic clock in/out
- [ ] Worker attendance patterns and insights
- [ ] Multi-language support
- [ ] Dark mode
- [ ] Chat between workers and managers
- [ ] Equipment tracking
- [ ] Task assignment and tracking

## 📞 Support

For issues or questions, please contact the development team.

## 📄 License

Proprietary - All rights reserved

---

Built Exclusively for the use of Oakdale Drywall & Acoustics Management Team, Exclusively. 