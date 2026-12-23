# SplitEase – Split Expenses. Stay Friends.

**SplitEase** is a full-stack expense-sharing application inspired by Splitwise. It helps users manage shared expenses, create groups, divide costs equally, track individual balances, and calculate settlement suggestions.

Built using the **MERN stack** (MongoDB, Express.js, React, Node.js) with JavaScript.

---

## 1. Features

- JWT-based user authentication.
- Password hashing using bcryptjs.
- Create expense-sharing groups.
- Add existing users to groups.
- Automatically include the group creator as a member.
- View groups belonging to the logged-in user.
- Add expenses with equal splitting.
- Track individual member balances.
- Generate settlement suggestions.
- View group expense history.
- Validate expense amounts and group membership.
- Protect group data from unauthorized users.
- Store monetary values as integer paise to avoid floating-point precision errors.
- Centralized API error handling.
- Responsive frontend interface.
- Success and error feedback for user actions.

---

## 2. Tech Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- Axios
- React Router DOM
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JWT (JSON Web Token) Authentication
- bcryptjs

### Testing and Development
- Jest
- Supertest
- Git and GitHub
- VS Code
- Postman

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
│   ├── tests/
│   │   ├── auth.test.js
│   │   ├── expense.integration.test.js
│   │   ├── expenseModel.test.js
│   │   ├── group.integration.test.js
│   │   ├── health.test.js
│   │   ├── settlement.test.js
│   │   └── splitExpense.test.js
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
├── Frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

---

## 4. Prerequisites

Before running the project, install:

- [Node.js](https://nodejs.org/)
- npm (comes with Node.js)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- [Git](https://git-scm.com/)

---

## 5. Clone the Repository

```bash
git clone https://github.com/Beastgourav/SplitEase.git
```

Navigate into the project:

```bash
cd SplitEase
```

---

## 6. Backend Installation and Setup

### Step 1: Navigate to Backend

```bash
cd Backend
```

### Step 2: Install dependencies

```bash
npm install
```

### Step 3: Configure environment variables

Create a `.env` file inside the `Backend` directory.

Use `.env.example` as a reference.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_strong_jwt_secret
```

Replace the values with your own MongoDB connection string and a strong JWT secret.

**Important:** Never commit your `.env` file or expose database credentials.

### Step 4: Seed demo users

Run:

```bash
node seed/seedUsers.js
```

This creates three demo users in MongoDB.

### Step 5: Start the backend server

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

### Step 6: Check server health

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

## 7. Frontend Installation and Setup

Open another terminal from the project root.

### Step 1: Navigate to Frontend

```bash
cd Frontend
```

### Step 2: Install dependencies

```bash
npm install
```

### Step 3: Configure environment variables

Create a `.env` file inside the `Frontend` directory.

```env
VITE_API_URL=http://localhost:5000/api
```

### Step 4: Start the frontend

```bash
npm run dev
```

Open the local URL displayed in your terminal.

Make sure the backend server and MongoDB connection are running before using the application.

---

## 8. Demo Accounts

The following accounts are created by the seed script.

| Name | Email | Password |
|---|---|---|
| Amit | amit@example.com | amit123 |
| Riya | riya@example.com | riya123 |
| Mohit | mohit@example.com | mohit123 |

These credentials are for development and demonstration only.

---

## 9. API Documentation

**Base URL**

```text
http://localhost:5000/api
```

All protected endpoints require a valid JWT token.

### Authentication

| Method | Endpoint | Description | Auth |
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

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/users` | Get available users | Required |

### Groups

| Method | Endpoint | Description | Auth |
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

| Method | Endpoint | Description | Auth |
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

The `amount` is supplied in integer paise.

For example:

```text
10000 paise = ₹100
```

The expense is automatically divided equally among all group members.

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check backend server status |

### Authorization Header

All protected endpoints require:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

Requests without a valid token are rejected.

---

## 10. Money Calculation Strategy

All monetary values are stored as **integer paise** instead of floating-point rupees.

This avoids precision problems during expense calculations.

| Rupees | Paise |
|---|---:|
| ₹1 | 100 |
| ₹100 | 10,000 |
| ₹500 | 50,000 |
| ₹1,500 | 150,000 |

### Equal Expense Splitting

When a group expense is created, the total amount is divided equally among all group members.

For example:

```text
Total expense = ₹1,500
Number of members = 3

Each member's share = ₹500
```

### Handling Unequal Remainders

Sometimes an expense cannot be divided equally into whole paise.

For example:

```text
₹100 = 10,000 paise

10,000 / 3 = 3,333 remainder 1
```

The split becomes:

| Member | Share |
|---|---:|
| Member 1 | 3,334 paise (₹33.34) |
| Member 2 | 3,333 paise (₹33.33) |
| Member 3 | 3,333 paise (₹33.33) |
| **Total** | **10,000 paise (₹100)** |

The extra paise are distributed one by one among the first members.

Therefore, the sum of all individual shares always equals the original expense amount.

---

## 11. Balance Calculation

Balances are calculated dynamically from stored expense records rather than stored separately.

For every expense:

1. Add the full expense amount to the payer's balance.
2. Subtract each member's individual share from their balance.

### Example

Amit pays ₹1,500 for a hotel booking shared equally among Amit, Riya, and Mohit.

| Member | Paid | Share | Final Balance |
|---|---:|---:|---:|
| Amit | ₹1,500 | ₹500 | +₹1,000 |
| Riya | ₹0 | ₹500 | -₹500 |
| Mohit | ₹0 | ₹500 | -₹500 |

### Balance Interpretation

- **Positive balance:** Other members owe this person money.
- **Negative balance:** This person owes money.
- **Zero balance:** Nothing is owed.

The sum of all member balances is always zero.

### Settlement Suggestions

SplitEase uses a greedy creditor-debtor matching approach to calculate settlement suggestions.

For the above example:

```text
Riya  → Amit: ₹500
Mohit → Amit: ₹500
```

The algorithm matches members who owe money with members who are owed money, reducing unnecessary payment transfers.

The greedy approach produces valid settlements but does not guarantee the mathematically minimum number of transactions in every case.

---

## 12. Security and Validation

The backend implements several security and validation measures:

- Passwords are hashed using bcryptjs.
- JWT tokens are used for authentication.
- Protected routes verify authorization tokens.
- Only group members can view or add expenses to a group.
- Expense payer must belong to the group.
- Group members must be valid existing users.
- Expense amount must be between ₹1 and ₹1,00,000.
- Monetary values must be integer paise.
- Expense shares must add up exactly to the total.
- Duplicate members in expense splits are rejected.
- Internal server errors do not expose implementation details.

---

## 13. Testing

The backend uses **Jest and Supertest** for unit and integration testing.

Run the test suite from the Backend directory:

```bash
npm test
```

### Test Coverage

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

### Current Test Results

**38 tests passed across 6 test suites.**

Integration tests use a separate test database configured through `.env.test`.

Never point the test database configuration at your development database.

---

## 14. Future Improvements

The core expense-sharing functionality and frontend integration are implemented.

Potential future enhancements include:

- Settle-up functionality to record completed payments.
- Expense history filtering by date, payer, and description.
- Improved settlement optimization to minimize the number of transactions.
- Production deployment with frontend and backend hosting.
- Additional automated frontend and end-to-end tests.
- Enhanced authentication security and session management.

---

## 15. Author

**SplitEase – Full Stack Intern Assignment**

Built using JavaScript, React, Node.js, Express.js, MongoDB, and Tailwind CSS.

GitHub: [Beastgourav](https://github.com/Beastgourav)

Repository: [SplitEase](https://github.com/Beastgourav/SplitEase)

---

**Split expenses. Stay friends.**