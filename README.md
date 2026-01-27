👨‍👩‍👧‍👦 Family Medical Vault
Secure. Collaborative. AI-Powered.

Family Medical Vault is a healthcare-grade records management platform built to ensure that your family's vital health data is safe and accessible whenever it's needed. By combining real-time collaboration with AI-driven insights, it simplifies complex medical histories into a single, shared dashboard.

🎯 Key Features
🔐 Advanced Authentication
Real Google Sign-In: Integrated with Firebase for official Google OAuth, allowing users to sign in securely with their actual Gmail accounts.
Email & Password: Traditional authentication with secure session management.
Demo Mode: A "one-click" testing environment to explore features without account creation.
Secure Sessions: Persistent 24-hour sessions with automatic logout for security.

👪 Family Referral & Collaboration System
Create Family Vault: Admins can establish a new vault and receive a unique 8-character referral code (e.g., ABCD1234).
Join via Code: Family members join existing vaults instantly using the shared referral code.
Shared Data Access: All members see the same medical documents, family member lists, and upload history.
Role-Based Identity: Assign roles like "Father," "Mother," or "Son" to track records accurately.

📋 Medical Records Management
Smart Uploads: Support for PDF, JPG, and PNG medical documents.
AI-Powered Analysis: Automated text extraction (OCR) and document summarization to highlight key medical data.
Categorization: Organizes records by medical condition (e.g., Diabetes, Cardiology).
Global Search: Natural language search to find specific reports across the entire family vault.

🚨 Emergency Access Mode
Instant Profiles: One-click access to critical info: blood group, allergies, and chronic conditions.
Emergency Contacts: Immediate visibility of designated family emergency contacts.
QR Code Ready: Designed for hospital use, allowing quick scanning of medical summaries.

🔄 User Journey & Flow
Landing Page (index.html): Overview of features, security, and "Get Started" call-to-action.
Authentication (login.html): Sign in via Google or Email/Password.
Family Setup (family-setup.html): The user chooses to either "Create" a new family space (obtaining a code) or "Join" one using an existing code.
Shared Dashboard (dashboard.html): The central hub for uploading documents, managing family members, and viewing health stats.
Emergency View (emergency.html): A specialized high-visibility mode for crisis situations.

📁 Technical Architecture
Frontend Stack
Core: HTML5, CSS3 (Custom Grid/Flexbox Layouts).
Logic: Vanilla JavaScript (Modular ES6+ patterns).
Animations: Intersection Observer API for smooth fade-in effects.
Backend & Storage
Real Auth: Google Firebase (Authentication & Project Hosting).
Persistent Data: Decentralized localStorage system to manage family IDs and vault data across sessions for the demo environment.
Configuration: Centralized firebase-config.js for easy project environment switching.

🚀 Setup & Installation
Local Development
Extract all files into a project directory.
Open with Live Server: Right-click index.html in VS Code and select "Open with Live Server" to ensure all JavaScript modules load correctly.
Firebase Integration (Optional but Recommended)
To enable live Google Sign-In, follow these steps:
Create a project in the Firebase Console.
Enable Google Authentication in the "Sign-in method" tab.
Register a Web App to get your firebaseConfig object.
Update firebase-config.js with your specific API Key and Project IDs.

🛡️ Security & Privacy
End-to-End Encryption: AES-256 at rest and TLS 1.2+ in transit through Google Cloud architecture.
Audit Logs: Every access is tracked with timestamps and user IDs.
Isolation: Family data is stored under unique IDs to prevent cross-contamination between different family vaults.

