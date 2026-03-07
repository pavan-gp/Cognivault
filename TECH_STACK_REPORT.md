# CogniVault AI - Technical Architecture Report

## 1. Overview
CogniVault is a Deepfake KYC (Know Your Customer) Engine designed to authenticate identities and detect synthetic media (deepfakes) with high precision (>95%). The application features a modern, premium user interface, a secure authentication flow, and an advanced biometric processing backend.

---

## 2. Frontend Architecture
The frontend is built for performance, aesthetics, and user experience. 

- **Core Framework**: **React.js (v19)** running on **Vite**. Vite provides lightning-fast hot module replacement and bundle optimization.
- **Routing**: **React Router DOM (v7)** handles client-side navigation between the Home (Analyzer), Authentication, and Dashboard pages seamlessly without page reloads.
- **Styling & Theming**: 
  - **Tailwind CSS (v4)** for utility-first responsive design.
  - A custom Glassmorphism design system utilizing transparency (`backdrop-blur`) and CSS variables for a premium aesthetic.
  - Full support for Dynamic Light and Dark modes.
- **Animations**: **Framer Motion** powers the smooth entry animations, page transitions, and the circular progress SVG animations.
- **Charting**: **Recharts** is used for the interactive "Probability Mapping" area chart.
- **Icons**: **Lucide React** provides consistent, clean iconography across the interface.
- **PDF Generation**: Native **jsPDF** integration allows users to download professional text-based forensic reports directly from the browser.

---

## 3. Backend Architecture
The backend is a robust RESTful API designed to handle authentication, file uploads, and model inference simulation.

- **Core Framework**: **Python / Flask**. Flask acts as the lightweight, fast-routing API server connecting the frontend to the deep learning models.
- **Database**: **SQLite** (via `sqlite3`). A locally embedded database used to store:
  - User credentials (Email, Hashed Passwords, Registration Dates)
  - Historical analysis records (Timestamps, Media Types, Analysis Results)
- **Security & Password Hashing**: **Bcrypt** is used to securely salt and hash user passwords before storing them in the database.
- **Authentication**: **JWT (JSON Web Tokens)** via `PyJWT`. The server issues a signed stateless token valid for 24 hours upon login, which the frontend stores in `localStorage` to access protected routes.
- **Cross-Origin Requests**: **Flask-CORS** enables secure communication between the Vite development server (port 517x) and the Flask API (port 5000).

---

## 4. Authentication Flow (Detailed)
1. **Registration**: The user submits their Name, Email, and Password on the frontend. The backend hashes the password using `bcrypt` and stores the user in the `users` table via `database.py`.
2. **Login**: The user enters their credentials. The backend retrieves the user via email and compares the stored hash with the provided password using `bcrypt.checkpw()`.
3. **Token Issuance**: If valid, the backend creates a JWT encoded with a secret key (`JWT_SECRET`) and an expiration time (24 hours).
4. **Client Storage**: The frontend React app receives the token and the user's details, saving them in local storage. 
5. **Protected Routes**: When the user tries to access `/dashboard` or the PDF generation module, the frontend checks for the existence of this JWT token (simulating an auth guard).
6. **Logout**: The token is destroyed from local storage, and the user is redirected to the public analyzer landing page.

---

## 5. Website Features & Capabilities
1. **Biometric Forensic Suite**: Displays 6 distinct circular progress indicators mapping out specific vulnerabilities (e.g., Facial Landmark Consistency, Skin Texture, Frame-to-Frame Continuity).
2. **Deepfake Probability Mapping**: Real-time Area Chart rendering temporal inference scores (probability of a fake over time).
3. **Dual Media Upload**: Supports both static image analysis and live webcam digital video capture/uploading.
4. **Downloadable PDF Reports**: Enterprise-grade forensic report generator that parses the current analysis details into a professional, printable PDF document.
5. **Session History Tracking**: Logged-in users can view their past scans (retrieved securely from the SQLite database).
6. **Global Chatbox**: A floating AI assistance terminal available globally across the application.
