# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.








# VisitFlow - Visitor Pass Management System (Client)



The frontend provides a user-friendly interface for visitor registration, appointment scheduling, host approval, digital visitor pass generation, QR code scanning, and visitor check-in/check-out.

The application provides role-based access for administrators, security staff, hosts, and visitors.

## Technologies Used

- React  |Building the user interface |
- React DOM  |Rendering React components |
- React Router DOM  |Navigation and protected routes |
- Axios  |Backend API communication |
- Bootstrap  |Responsive UI design |
- HTML5 QR Code  |Scanning visitor QR codes |
- QRCode React  |Displaying visitor QR codes |
- Vite  |Frontend development and build tool |
- ESLint  |Code quality and validation |

## User Roles

### Admin

- Login using administrator credentials.
- View the organization dashboard.
- Manage organization users.
- Create security and host accounts.
- Create visitor invitations.
- Approve or reject visitor appointments.
- Issue visitor passes.

### Security / Frontdesk

- Register visitors with personal details and photos.
- View registered visitor records.
- Create visitor invitations.
- Issue passes for approved appointments.
- Scan visitor QR codes.
- Perform visitor check-in and check-out.
- View, search, and filter visitor check logs.

### Employee / Host

- Create visitor invitations.
- View personal invitations.
- Review pending appointment requests.
- Approve or reject visitor appointments.
- Provide rejection reasons.
- View appointment details and status history.

### Visitor

- Create an account and log in.
- Register personal details and upload a photo.
- Request an appointment with a host.
- View issued digital visitor passes.
- Display the visitor pass QR code.
- Download the visitor pass as a PDF badge.

## Implemented Features

### 1. Authentication and Authorization

- User signup and login.
- JWT-based authentication.
- Role-based protected routes.
- Authentication state management using Context API.
- Session management using local storage.
- Logout functionality.
- Unauthorized access handling.

### 2. Visitor Registration

- Visitor registration form.
- Personal and contact details.
- Organization and host information.
- Purpose of visit.
- Visitor photo upload.
- Form validation.
- Visitor records display.

### 3. Appointment Management

- Visitor invitations.
- Appointment requests.
- Visit date and time selection.
- Pending appointment approvals.
- Appointment approval and rejection.
- Rejection reason management.
- Appointment status badges.
- Appointment details and history.

### 4. Digital Visitor Pass

- Pass issuance for approved appointments.
- QR code display.
- Digital visitor pass viewing.
- PDF visitor badge download.
- Visitor pass status display.

### 5. QR Code Check-In and Check-Out

- Camera-based QR code scanning.
- Check-in and check-out action selection.
- QR code verification through backend APIs.
- Visitor entry and exit confirmation.
- Success and error messages.
- Visitor check log display.

### 6. Dashboard and Visitor Records

- Role-based dashboard interface.
- User profile and organization information.
- Quick action navigation.
- Visitor records display.
- Check-in and check-out logs.
- Search and filter functionality.


## Features Not Implemented

The following assignment requirements have not been implemented in the current version:

- Email notifications.
- SMS notifications.
- Dashboard analytics and statistical visualization.

The application includes a basic role-based dashboard for navigation and user information. However, advanced dashboard analytics, charts, and statistical reports are not implemented.



# QR Code Scanning 

The system supports QR code scanning through direct image upload using the html5-qrcode package.


Security personnel can upload an image containing the
visitor's QR code to verify the visitor pass and perform
check-in and check-out operations.

Live camera-based QR code scanning is not implemented.


# Installation and setup
cd client
npm install
npm react
npm react-dom
npm react-router-dom
npm run dev
npm axios
npm html5-qrcode
npm qrcode.react

# Frontend Routes

/login - User login

/signup - Visitor account registration

/dashboard - Role-based dashboard

/admin/users - User and staff management

/appointments/invite - Create visitor invitation

/appointments/pending - Pending appointment approvals

/appointments/my-invitations - Host invitations

/appointments/:id - Appointment details

/security/issue-pass - Issue visitor pass

/security/scanner - QR code scanner

/security/logs - Visitor check logs

/security/visitors - Visitor registration by security

/security/visitors/list - Registered visitor list

/visitor/register - Visitor self-registration

/visitor/appointment - Request appointment

/visitor/pass - View and download visitor pass 

/unauthorized - Unauthorized access page 



## Application Workflow

1. Admin logs in using the seeded administrator account.
2. Admin creates host and security accounts.
3. Visitor creates an account and logs in.
4. Visitor completes registration with personal details and photo.
5. Visitor requests an appointment or receives an invitation.
6. Host or admin reviews the appointment.
7. Host or admin approves or rejects the appointment.
8. Admin or security issues a pass for an approved appointment.
9. Visitor views the digital pass and QR code.
10. Visitor downloads the PDF visitor badge if required.
11. Security scans the QR code to check in the visitor.
12. Security scans the QR code again to check out the visitor.
13. Visitor entry and exit records are stored in the system.

## API Integration

The frontend communicates with the Express backend using Axios.

Live Link:- https://kaleidoscopic-sunburst-363d79.netlify.app/login
