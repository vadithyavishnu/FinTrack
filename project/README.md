# 💹 FinanceOS — Finance Management System

A production-grade, role-based finance/rent/shop/customer management system with stock-market style analytics dashboards.

---

## 🖥️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, Framer Motion, ApexCharts |
| Backend | Node.js, Express.js |
| Database | MySQL (via Sequelize ORM) |
| Auth | JWT + bcrypt |

---

## 🗂️ Project Structure

```
project/
├── frontend/          # React Vite app
├── backend/           # Express API server
├── README.md
└── .gitignore
```

---

## ⚡ Quick Start

### Prerequisites
- Node.js 18+
- MySQL 8.0+
- npm or yarn

---

### 1. Database Setup

```sql
-- Log into MySQL and run:
CREATE DATABASE finance_manager;
```

Or import the full schema:
```bash
mysql -u root -p finance_manager < backend/database/schema.sql
```

---

### 2. Backend Setup

```bash
cd backend
npm install
```

Edit `.env`:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=finance_manager
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRE=7d
NODE_ENV=development
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
ADMIN_EMAIL=admin@financemanager.com
```

If you see `Access denied for user 'root'@'localhost'`, update `DB_PASSWORD` in `backend/.env` to your MySQL root password. If your local root account has no password, set `DB_PASSWORD=`.

Start backend:
```bash
npm run dev      # Development (with nodemon)
npm start        # Production
```

The server starts at **http://localhost:5000**. On first start, the admin account is auto-created.

---

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at **http://localhost:5173**

---

## 🔐 Default Credentials

| Role | Username | Password |
|------|----------|----------|
| Admin | `admin` | `admin123` |

> Admin creates Owners. Owners create Viewers/Customers.

---

## 👥 Role System

### Admin
- Full system access
- Create / manage Owners and Viewers
- View all analytics & graphs
- Monitor entire system

### Owner
- Created by Admin only
- Create & manage Customers (Viewers)
- Record payments and expenses
- View personal analytics & graphs
- Finance overview

### Viewer / Customer
- Created by Admin or Owner
- View own payment history
- View own pending dues
- View notices and alerts
- **Cannot** see graphs or other users

---

## 📊 Finance Calculation

```
Monthly Due = Rent + Current Bill + Maintenance

After collecting ₹4,000 on a ₹20,000 rent:
  Rent Left        = ₹16,000
  Total Pending    = ₹16,000
  Collection Rate  = 20%
```

All calculations are automatic and real-time.

---

## 📡 API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/change-password` | Change password |

### Users
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/users` | Create user |
| GET | `/api/users` | List users |
| GET | `/api/users/:id` | Get user |
| PUT | `/api/users/:id` | Update user |
| DELETE | `/api/users/:id` | Delete user (admin only) |

### Payments
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/payments` | Record payment |
| GET | `/api/payments` | List payments |
| GET | `/api/payments/finance/me` | Viewer: own finance |
| GET | `/api/payments/finance/:id` | Owner/Admin: viewer finance |

### Expenses
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/expenses` | Add expense |
| GET | `/api/expenses` | List expenses |
| DELETE | `/api/expenses/:id` | Delete expense |

### Analytics
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/analytics` | Full analytics (12 months) |
| GET | `/api/analytics/dashboard` | Dashboard stats |

### Notifications
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/notifications` | Get notifications |
| PUT | `/api/notifications/:id/read` | Mark read |
| PUT | `/api/notifications/read-all` | Mark all read |

---

## 🎨 UI Features

- **Dark theme** — Zerodha/TradingView inspired
- **Glassmorphism** cards and panels
- **Animated stats** cards with Framer Motion
- **ApexCharts** stock-market style graphs:
  - Income Area Chart
  - Expense Bar Chart
  - Balance Line Chart (Income vs Expense)
  - Profit/Loss Area Chart (green/red)
- **Responsive** — works on mobile, tablet, desktop
- **Toast notifications** — success/error/info
- **Loading skeletons** during data fetch
- **Role-based navigation** — sidebar adapts per role
- **Live indicator** in navbar
- **Pending payment alerts** for viewers

---

## 🔒 Security

- JWT tokens with 7-day expiry
- bcrypt password hashing (10 rounds)
- Role-based middleware on all protected routes
- Sequelize ORM prevents SQL injection
- CORS configured for frontend only

---

## 🚀 Production Deployment

### Backend
```bash
NODE_ENV=production npm start
```

### Frontend
```bash
npm run build
# Serve dist/ with nginx or any static server
```

### Environment
- Change `JWT_SECRET`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET` to long random strings
- Use strong MySQL credentials
- Set `FRONTEND_URL` in backend `.env` to your frontend domain
- Set `VITE_API_URL` in `frontend/.env` or on the host to your deployed backend API URL

### Production Deployment
- In the frontend, configure `VITE_API_URL` to the deployed backend API endpoint, e.g. `https://app.example.com/api`
- In the backend, configure `FRONTEND_URL` to the frontend origin, e.g. `https://app.example.com`
- Run `npm run migrate` in `project/backend` rather than relying on `sequelize.sync()` in production
- Configure SPA fallback rewrites for static hosting:
  - Netlify / Vercel: use `frontend/public/_redirects` or `frontend/vercel.json`
  - nginx: `try_files $uri /index.html;`

### Features to note
- API includes export endpoints for payments, transactions, and expenses under `/api/export`
- Auth uses refresh-token flow with a secure `refresh_token` cookie and JWT access tokens
- Notification preferences are stored per user and support email/sms reminders and payment confirmation settings

---

## 📁 Key Files

```
backend/
  server.js              # Express app entry point
  config/db.js           # Sequelize + MySQL connection
  utils/seedAdmin.js     # Auto-creates admin on start
  utils/calculateFinance.js  # Finance calculation logic

frontend/
  src/App.jsx            # Root app with router + toast
  src/context/AuthContext.jsx  # Auth state management
  src/routes/AppRoutes.jsx     # All route definitions
  src/components/charts/       # ApexCharts components
  src/pages/               # All dashboard pages
```

---

## 💡 Tips

- Use the **Demo Credentials** buttons on the login page for quick testing
- Admin can see all users; owners only see their own customers
- Finance calculations auto-update when payments are recorded
- All graphs use real data from the database

---

Made with ❤️ for modern finance management
