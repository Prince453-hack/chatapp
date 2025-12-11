# Chat Support App

A real-time chat support system built with Next.js, integrating with GTrac for vehicle-based customer support.

## Features

- 🔐 Single admin authentication
- 💬 Real-time messaging with Socket.IO
- 📱 Vehicle-based chat organization
- 📎 File uploads (images, PDFs, documents)
- 🔄 Live vehicle status tracking
- 🔗 GTrac integration with popup chat
- 📊 Admin dashboard for managing conversations

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Hono framework
- **Database**: MySQL with Drizzle ORM
- **Real-time**: Socket.IO
- **Authentication**: JWT with HTTP-only cookies
- **File Upload**: Multer with local storage

## Setup Instructions

### 1. Database Setup

First, create a MySQL database for the application.

### 2. Environment Configuration

Update the `.env.local` file with your database credentials:

```env
# Database Configuration
DATABASE_URL="mysql://username:password@localhost:3306/chatapp"

# JWT Secret (change this!)
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"

# Next.js Configuration
NEXT_PUBLIC_API_URL="http://localhost:3000"

# GTrac Integration (optional)
GTRAC_API_URL="http://your-gtrac-domain.com/api"
GTRAC_API_KEY="your-gtrac-api-key"
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Database Migration

Generate and push the database schema:

```bash
# Generate migration files
npm run db:generate

# Push to database
npm run db:push
```

### 5. Seed Database

Create the default admin user:

```bash
npm run db:seed
```

This will create an admin user with:

- **Username**: `admin`
- **Password**: `admin123`

**🔑 Important**: Change the default password after first login!

### 6. Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Default Login

- **URL**: `http://localhost:3000`
- **Username**: `admin`
- **Password**: `admin123`

## GTrac Integration

### Embedding Chat Button

To integrate with GTrac, add this JavaScript code to your vehicle pages:

```html
<script>
  function openChatSupport() {
    const popup = window.open(
      "http://localhost:3000/chat-popup?vehicleId=VEHICLE_ID&userId=USER_ID&vehicleName=VEHICLE_NAME&username=USERNAME",
      "chat-support",
      "width=400,height=600,scrollbars=yes,resizable=yes"
    );
  }
</script>

<button onclick="openChatSupport()" class="chat-support-btn">
  💬 Chat Support
</button>
```

Replace the placeholder values:

- `VEHICLE_ID`: GTrac vehicle identifier
- `USER_ID`: GTrac user identifier
- `VEHICLE_NAME`: Display name for the vehicle
- `USERNAME`: Display name for the user

### API Endpoints for GTrac

- `POST /api/gtrac/chat-opened` - Notify when vehicle chat is opened
- `POST /api/gtrac/chat-closed` - Notify when vehicle chat is closed
- `POST /api/vehicles/status` - Update vehicle online status

## API Documentation

### Authentication

- `POST /api/auth/login` - Admin login
- `POST /api/auth/logout` - Admin logout
- `GET /api/auth/me` - Get current user
- `POST /api/auth/register` - Create admin user

### Chats

- `GET /api/chats` - Get all chats
- `POST /api/chats` - Create/get chat for vehicle
- `GET /api/chats/messages` - Get messages for chat
- `POST /api/chats/messages` - Send message

### Vehicles

- `GET /api/vehicles/status` - Get vehicle status
- `POST /api/vehicles/status` - Update vehicle status
- `PUT /api/vehicles/status` - Bulk update vehicle statuses

### File Upload

- `POST /api/upload` - Upload file
- `GET /api/upload` - List uploaded files

## Database Schema

- **admins**: Admin users for the chat app
- **users**: GTrac users who initiate chats
- **vehicles**: Vehicles associated with users
- **chats**: Chat conversations between admin and vehicle users
- **messages**: Individual messages in chats
- **file_uploads**: Uploaded files metadata

## Security & Production

- Change default admin password immediately
- Use strong JWT_SECRET in production
- Implement rate limiting for API endpoints
- Use HTTPS in production
- Configure proper CORS policies
