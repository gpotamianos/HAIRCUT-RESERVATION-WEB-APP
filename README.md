# 💈 Haircut Reservation Web App

A full-stack web application for booking haircut appointments online.  
Built for a local salon to simplify appointment scheduling and improve customer experience.

## 🛠 Tech Stack

- **Frontend:** React.js, Bootstrap
- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL
- **Other:** REST API, Axios, JWT, CSS

## ✨ Features

- Browse available appointment slots
- Create and manage reservations
- Admin dashboard for managing bookings
- User authentication and role-based access
- Responsive design for mobile and desktop

## 🚀 Getting Started

### Installation

1. Clone the repository:

```bash
git clone https://github.com/gpotamianos/haircut-reservation-app.git
```

2. Create a .env file in the /haircut-app-backend directory with:

```bash
# Email settings
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_app_password
BARBER_EMAIL=barber_email@example.com

# Server configuration
PORT=5000
BASE_URL=http://localhost:5000/

# Admin credentials
ADMIN_USERNAME=your_admin_username
ADMIN_PASSWORD=your_admin_password

# Database
DATABASE_URL=your_postgresql_connection_string

# JWT
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d

# Webhook or external API secret
RESPOND_SECRET=your_respond_secret
```

3. Start the application

```bash
# Backend
cd haircut-app-backend
npm install
npm node index.js

# Frontend (in another terminal)
cd haircut-app-frontend
npm install
npm start
```

## 📷 Screenshots
![alt text](<Στιγμιότυπο οθόνης (327).png>)
![alt text](<Στιγμιότυπο οθόνης (328).png>)
![alt text](<Στιγμιότυπο οθόνης (330).png>)

