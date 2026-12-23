# SplitEase – Split Expenses. Stay Friends.

**SplitEase** is a full-stack expense-sharing application inspired by Splitwise. It helps users manage shared expenses, create groups, divide costs equally, track individual balances, and calculate settlement suggestions.

The project is built using the MERN stack (MongoDB, Express.js, React, Node.js) with JavaScript.

---

## 1. Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JWT (JSON Web Token) Authentication
- bcryptjs for password hashing
- Jest and Supertest for testing

### Frontend
- React.js
- Vite
- Tailwind CSS

### Development Tools
- Git and GitHub
- VS Code
- Postman
- MongoDB Atlas

---

## 2. Features

- JWT-based user authentication.
- Secure password hashing using bcryptjs.
- Create expense-sharing groups.
- Add existing users to groups.
- Automatically include the group creator as a member.
- View groups belonging to the logged-in user.
- Add equal-split expenses.
- Validate expense amounts and group membership.
- Track individual member balances.
- Generate settlement suggestions.
- Protect group data from unauthorized users.
- Store monetary values as integer paise to avoid floating-point precision errors.
- Centralized API error handling.

---

## 3. Project Structure

```text
SplitEase/
│
├── Backend/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── groupController.js
│   │   ├── expenseController.js
│   │   └── userController.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Group.js
│   │   └── Expense.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── groupRoutes.js
│   │   └── userRoutes.js
│   │
│   ├── seed/
│   │   └── seedUsers.js
│   │
│   ├── services/
│   │
│   ├── tests/
│   │   ├── health.test.js
│   │   ├── auth.test.js
│   │   ├── group.integration.test.js
│   │   ├── expense.integration.test.js
│   │   ├── expenseModel.test.js
│   │   ├── splitExpense.test.js
│   │   └── settlement.test.js
│   │
│   ├── utils/
│   │   ├── splitExpense.js
│   │   └── settlement.js
│   │
│   ├── app.js
│   ├── server.js
│   ├── package.json
│   ├── .env.example
│   └── .gitignore
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

---

## 4. Backend Installation and Setup

### Prerequisites

Install the following:
- Node.js and npm
- MongoDB Atlas account
- Git

### Step 1: Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate to the project:

```bash
cd SplitEase
```

### Step 2: Navigate to Backend

```bash
cd Backend
```

### Step 3: Install dependencies

```bash
npm install
```

### Step 4: Configure environment variables

Create a `.env` file inside the Backend directory.

Use the `.env.example` file as a reference.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Replace the values with your own MongoDB connection string and a strong JWT secret.

**Important:** Never commit your `.env` file or expose database credentials.

### Step 5: Seed demo users

Run:

```bash
node seed/seedUsers.js
```

This creates three demo users in MongoDB.

### Step 6: Start the backend server

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

### Step 7: Check server health

Open:

```text
http://localhost:5000/api/health
```

Expected response:

```json
{
  "success": true,
  "message": "SplitEase server is running!"
}
```

---

## 5. Demo Accounts

The following accounts are created by the seed script.

| Name | Email | Password |
|---|---|---|
| Amit | amit@example.com | amit123 |
| Riya | riya@example.com | riya123 |
| Mohit | mohit@example.com | mohit123 |

These credentials are for development and demonstration only.

---

## 6. API Documentation

Base URL:

```text
http://localhost:5000/api
```

### Authentication

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/auth/login` | Login and receive JWT | No |

**Login request:**

```json
{
  "email": "amit@example.com",
  "password": "amit123"
}
```

A successful login returns a JWT token and user information.

### Users

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/users` | Get available users | Required |

### Groups

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/groups` | Create a group | Required |
| GET | `/groups` | Get groups of logged-in user | Required |
| GET | `/groups/:id` | Get group details, expenses and balances | Required |

**Create group request:**

```json
{
  "name": "Goa Trip",
  "memberIds": [
    "USER_ID_1",
    "USER_ID_2"
  ]
}
```

The logged-in user is automatically included in the group.

A group must contain at least two members.

### Expenses

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/groups/:id/expenses` | Add an equal-split expense | Required |

**Create expense request:**

```json
{
  "description": "Hotel Booking",
  "amount": 10000,
  "paidBy": "USER_OBJECT_ID"
}
```

Here, `amount` is supplied in paise.

For example:

```text
10000 paise = ₹100
```

The expense is divided equally among all group members.

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check backend server status |

### Authorization Header

All protected endpoints require:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

Requests without a valid token are rejected.

---

## 7. Money Calculation Strategy

All monetary values are stored as integer paise instead of floating-point rupees.

This avoids precision problems during expense calculations.

Examples:

| Rupees | Paise |
|---|---:|
| ₹1 | 100 |
| ₹100 | 10,000 |
| ₹500 | 50,000 |
| ₹1,500 | 150,000 |

### Equal Expense Splitting

When a group expense is created, the total amount is divided equally among all group members.

For example:

Total expense = ₹1,500

Number of members = 3

Each member's share = ₹500.

### Handling Unequal Remainders

Sometimes an expense cannot be divided equally into whole paise.

For example:

₹100 = 10,000 paise

10,000 divided by 3:

| Member | Share |
|---|---:|
| Member 1 | 3,334 paise (₹33.34) |
| Member 2 | 3,333 paise (₹33.33) |
| Member 3 | 3,333 paise (₹33.33) |

The extra paise are distributed one by one among the first members.

Therefore, the sum of all shares always equals the original expense amount.

---

## 8. Balance Calculation

Balances are calculated dynamically from stored expense records rather than stored separately.

For each expense:

1. Add the full expense amount to the payer's balance.
2. Subtract each member's individual share from their balance.

### Example

Amit pays ₹1,500 for a hotel booking shared equally among Amit, Riya, and Mohit.

| Member | Paid | Share | Final Balance |
|---|---:|---:|---:|
| Amit | ₹1,500 | ₹500 | +₹1,000 |
| Riya | ₹0 | ₹500 | -₹500 |
| Mohit | ₹0 | ₹500 | -₹500 |

**Balance interpretation:**

- Positive balance: Other members owe this person money.
- Negative balance: This person owes money.
- Zero balance: Nothing is owed.

The sum of all member balances is always zero.

### Settlement Suggestions

SplitEase uses a greedy creditor-debtor matching approach to calculate settlement suggestions.

For the above example:

```text
Riya  → Amit: ₹500
Mohit → Amit: ₹500
```

This reduces unnecessary payment transfers while ensuring the suggested transfers settle the outstanding balances.

---

## 9. Security and Validation

The backend implements several security and validation measures:

- Passwords are hashed using bcryptjs.
- JWT tokens are used for authentication.
- Protected routes verify the authorization token.
- Only group members can view or add expenses to a group.
- Expense payer must belong to the group.
- Group members must be valid existing users.
- Expense amount must be between ₹1 and ₹1,00,000.
- Monetary values must be integer paise.
- Expense shares must add up exactly to the total.
- Duplicate members in expense splits are rejected.
- Internal server errors do not expose implementation details.

---

## 10. Testing

The backend uses **Jest and Supertest** for unit and integration testing.

Run the test suite:

```bash
npm test
```

### Current Test Results

**38 tests passed.**

The test suite covers:

- Health endpoint.
- Authentication and JWT validation.
- Group creation and input validation.
- Group membership authorization.
- Expense creation.
- Expense amount validation.
- Equal expense distribution.
- Remainder distribution.
- Balance calculation.
- Settlement suggestions.
- Expense model validation.
- Duplicate split-member validation.

Integration tests use a separate test database configured through `.env.test`.

Never point the test database configuration at your development database.

---

## 11. Future Improvements

- Complete React dashboard and frontend integration.
- Responsive group and expense pages.
- Expense history and filters.
- Settle-up functionality.
- Improved settlement optimization.
- Production deployment.
- Additional automated frontend and end-to-end tests.

---

## 12. Author

**SplitEase – Full Stack Intern Assignment**

Built using JavaScript, Node.js, Express.js, MongoDB, React, and Tailwind CSS.

---

*Split expenses. Stay friends.*