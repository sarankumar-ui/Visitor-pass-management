# VisitFlow - Visitor Pass Management System (Server)


## Project Overview

VisitFlow is a backend application developed using Node.js, Express.js, and MongoDB as part of a MERN stack Visitor Pass Management System.

The backend provides REST APIs for user authentication, role-based authorization, visitor registration, appointment management, QR code-based visitor passes, PDF badge generation, and visitor check-in/check-out.



## Technologies Used

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcrypt
- Multer
- QRCode
- PDFKit
- Node.js Crypto
- Express Validator
- CORS
- dotenv
- REST API




## User Roles

| Role | Responsibilities |
| --- | --- |
| Admin | Manage users, create staff accounts, approve appointments, and issue passes |
| Security | Register visitors, issue passes, scan QR codes, and manage visitor entry and exit |
| Host | Invite visitors and approve or reject appointments |
| Visitor | Register personal details, request appointments, and access digital passes |



## Implemented Features

### 1. Authentication and Authorization

- User signup and login APIs.
- JWT token generation and verification.
- Password hashing using bcrypt.
- Role-based authorization middleware.
- Protected API endpoints.
- Active account verification.
- Organization-based data access restrictions.
- Admin account creation using a seed script.

### 2. User and Staff Management

- Retrieve current authenticated user.
- Retrieve organization users.
- Create security and host accounts.
- Retrieve active hosts.
- Prevent duplicate user email addresses.
- Restrict staff creation to administrators.

### 3. Visitor Registration

- Store visitor name, email, and phone number.
- Store organization and host information.
- Record the purpose of visit.
- Upload visitor photos using Multer.
- Store visitor information in MongoDB.
- Retrieve registered visitor records.
- Retrieve the authenticated visitor's registration.

Supported image formats:

- JPG
- JPEG
- PNG

Maximum photo upload size: 2 MB.

### 4. Appointment Management

- Create visitor invitations and appointment requests.
- Store appointment date, time, host, and purpose.
- Retrieve appointment records.
- Retrieve pending appointments.
- Approve or reject appointments.
- Store rejection reasons.
- Maintain appointment status history.
- Prevent duplicate approval or rejection.
- Validate appointment dates and times.

### 5. Visitor Pass Issuance

- Issue passes for approved appointments.
- Generate unique QR tokens using Node.js Crypto.
- Generate QR code images using the QRCode library.
- Prevent duplicate pass issuance.
- Retrieve visitor-specific digital passes.
- Generate downloadable PDF visitor badges using PDFKit.
- Maintain visitor pass status.

### 6. Check-In and Check-Out

- Verify visitor QR tokens.
- Validate approved appointments.
- Verify the appointment date.
- Verify organization access.
- Record visitor check-in time.
- Record visitor check-out time.
- Prevent duplicate check-in.
- Prevent check-out before check-in.
- Store visitor entry and exit logs in MongoDB.

### 7. Visitor Records and Reporting

- Retrieve registered visitor records.
- Retrieve appointment records.
- Retrieve check-in and check-out logs.
- Store entry and exit timestamps.
- Provide data for frontend search and filtering.
- Support frontend CSV export through check log data.

## Features Not Implemented

The following assignment requirements have not been implemented in the current backend:

### Email Notifications

Automated email notifications for visitor invitations, appointment approvals, rejections, and pass issuance are not implemented.

### SMS Notifications

SMS gateway integration and automated SMS notifications are not implemented.

### Dashboard Analytics

Advanced analytics APIs, visitor statistics, graphical report data, and dashboard analytics are not implemented.

Basic visitor records, appointment records, and check logs are available.



## Installation and Setup
cd server
npm install
npm install express mongoose dotenv cors bcrypt jsonwebtoken multer qrcode pdfkit express-validator


## admin login
# Create the administrator account - node seedAdmin.js
ADMIN_NAME=System Admin
ADMIN_EMAIL=admin@visitflow.com
ADMIN_PASSWORD=Admin@12345
ADMIN_ORGANIZATION=IT


## Authentication APIs
POST - /user/signup - Register a visitor account

POST- /user/login - Authenticate a user

## User Management APIs
GET - /users/me - Get authenticated user

GET - /users - Get organization users

GET - /users/hosts - Get active hosts

POST - /users/staff - Create staff account

### Visitor APIs
POST - /visitors/register - Register visitor with photo

GET - /visitors - Retrieve visitor records

GET - /visitors/me - Retrieve current visitor registration


### Appointment APIs
POST - /appointments - Create appointment 

GET - /appointments - Retrieve appointments 

GET - /appointments/pending - Retrieve pending appointments 

GET - /appointments/:id - Retrieve appointment details 


PATCH - /appointments/:id/status - Approve or reject appointment 


### Visitor Pass APIs
POST - /passes/issue/:id - Issue pass using appointment ID

GET - /passes/my - Retrieve visitor passes 

GET - /passes/download/:id - Download PDF using pass ID 

### Check-In and Check-Out APIs
POST - /check/process - Verify QR token and process entry or exit

GET - /check/logs - Retrieve visitor check logs 


## Security Features

- Password hashing using bcrypt.
- JWT authentication.
- Role-based access control.
- Organization-based access restrictions.
- Unique QR tokens.
- Appointment approval validation.
- Duplicate pass prevention.
- Visitor pass date validation.
- File type and upload size validation.
- Input validation using Express Validator.
- Environment variables for sensitive configuration.




