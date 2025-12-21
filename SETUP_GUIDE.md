# Construction Management App - Quick Setup Guide

## 🎯 What is this app?

A comprehensive **iOS Construction Management App** that helps construction companies:
- ✅ Track worker attendance with GPS-based clock in/out
- ✅ Manage safety documentation (photos & PDFs)
- ✅ Communicate through site-specific announcements
- ✅ Generate Excel timesheet reports
- ✅ Assign workers to construction sites
- ✅ Review and approve safety documents

## 👥 Two Types of Users

### 1. **Workers** 🔨
- Clock in/out at construction sites
- Upload safety documentation
- View announcements
- Track their own timesheet

### 2. **Managers** 👔
- Add and manage workers
- Create and manage sites
- Review safety documents
- Generate timesheet reports
- Post announcements
- View analytics

## 🚀 How to Use

### Step 1: Login as Manager
```
Email: manager@construction.com
Password: manager123
```

### Step 2: Set Up Your Construction Sites
1. Go to **Workers** tab
2. Click the **+** button in the Sites section
3. Add site name and address

### Step 3: Add Workers
1. Stay in **Workers** tab
2. Click the **+** button in the Workers section
3. Fill in:
   - Worker name
   - Email (username for login)
   - Password
   - Assign sites (check the boxes)
4. Click **Add Worker**

### Step 4: Workers Can Now Login
Workers use the email and password you created to login on their devices.

## 📱 Worker Features

### Clock In/Out
1. Go to **Clock In/Out** tab
2. Select your construction site
3. Allow location access
4. Click **Clock In**
5. When done, click **Clock Out**

### Upload Safety Docs
1. Go to **Safety Docs** tab
2. Select site
3. Click **Upload Document**
4. Choose:
   - Take Photo (camera)
   - Choose Photo (gallery)
   - Upload PDF
5. Document sent for manager review

### View Announcements
1. Go to **Announcements** tab
2. See all updates for your assigned sites

## 💼 Manager Features

### View Timesheets
1. Go to **Timesheets** tab
2. Filter by site if needed
3. Click **Export Excel** to download report

### Review Safety Documents
1. Go to **Safety Review** tab
2. Filter by site/status
3. Tap on a document to preview
4. Click **Approve** or **Reject**

### Post Announcements
1. Go to **Announcements** tab
2. Click **New Announcement**
3. Select site
4. Enter title and content
5. Click **Post**

### View Dashboard
- See total workers, sites, and active workers
- Today's activity summary
- Pending safety document reviews

## 🔑 Key Features

### GPS Tracking
- Automatic location capture during clock in/out
- Verifies workers are at the correct site
- Location data included in Excel reports

### Excel Reports
- Complete timesheet with:
  - Worker name
  - Site name
  - Clock in/out times
  - Total hours
  - GPS locations
- Filter by site and date range

### Safety Documentation
- Photo capture from camera
- Upload existing photos
- PDF document support
- Manager approval workflow

## 📊 App Structure

```
Login Screen
    ↓
Role-based Navigation
    ↓
┌─────────────┬─────────────┐
│   WORKER    │   MANAGER   │
├─────────────┼─────────────┤
│ Dashboard   │ Dashboard   │
│ Clock In/Out│ Workers     │
│ Safety Docs │ Timesheets  │
│ Announcemnts│ Safety Rev. │
│ Profile     │ Announcemnts│
└─────────────┴─────────────┘
```

## ⚙️ Technical Details

- **Frontend**: Expo (React Native)
- **Backend**: FastAPI (Python)
- **Database**: MongoDB
- **Authentication**: JWT tokens

## 🔒 Security

- Encrypted passwords (BCrypt)
- JWT token authentication
- Role-based access control
- Site-specific data access for workers

## 📱 Device Requirements

- **iOS**: iPhone/iPad with iOS 13+
- **Permissions needed**:
  - Location (for clock in/out)
  - Camera (for safety photos)
  - Photo Library (for uploading photos)

## 🆘 Troubleshooting

### Can't log in?
- Make sure you're using the correct email and password
- Managers: use `manager@construction.com` / `manager123`
- Workers: use credentials provided by your manager

### Location not working?
- Go to device Settings
- Find the app
- Enable Location permissions

### Camera not working?
- Go to device Settings
- Find the app
- Enable Camera permissions

## 📞 Support

For questions or issues, contact your system administrator.

---

**Ready to get started?** Open the app and login with the manager credentials above!
