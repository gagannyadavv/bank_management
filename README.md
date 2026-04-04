# Bank Management System (Backend)

A backend application that simulates basic banking operations like account creation, balance checking, and money transfers between users.

---

## Features

* User registration and login
* JWT-based authentication
* Account creation and initialization
* Transfer money between users
* Check account balance
* Basic transaction tracking
* Error handling and validations

---

## Tech Stack

* Node.js
* Express.js
* MongoDB
* JWT

---

## API Endpoints

### Authentication & Account

* `POST /register` → Register a new user
* `POST /login` → Login and get token
* `POST /creating-account` → Create bank account
* `POST /initial-funds` → Add initial balance (system user)
* `POST /logout` → Logout user

### Transactions

* `POST /transactions` → Transfer money between accounts

### Balance

* `GET /balance` → Get account balance

---

## Setup

```bash
git clone https://github.com/gagannyadavv/bank_management.git
cd bank_management
npm install
```

Create a `.env` file:

```env
PORT=5000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_secret
```

Run the server:

```bash
npm start
```

---

## About

Built this project to understand how backend systems handle authentication, transactions, and real-world logic like balance validation and fund transfers.
