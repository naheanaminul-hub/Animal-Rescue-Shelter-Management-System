# Animal Rescue & Shelter Management System
## Software Requirements Specification (SRS)

### Acronyms and Abbreviations

- SRS: Software Requirements Specification
- AI: Artificial Intelligence
- API: Application Programming Interface
- MERN: MongoDB, Express.js, React.js, Node.js
- JWT: JSON Web Token
- UI: User Interface
- DB: Database
- CRUD: Create, Read, Update, Delete
- RBAC: Role-Based Access Control

---

# 1. Description

Animal Rescue & Shelter Management System is a web-based platform designed to simplify animal rescue operations, shelter management, lost-and-found reporting, pet adoption, and animal welfare activities.

The primary objective of this project is to create a centralized platform where users can report missing or found animals, request rescue assistance, identify their lost pets through AI-based image matching, and apply for animal adoption.

The system introduces an AI-assisted animal image matching feature that compares uploaded pet photographs with existing found-animal records to identify possible matches. Users can submit ownership claims, which are reviewed and verified by administrators before an animal is returned.

Additionally, the platform provides pet marketplace services, animal medical records, volunteer management, donation management, and shelter administration through a dedicated dashboard.

**Purpose:** To develop an organized and user-friendly digital platform that improves animal rescue, pet recovery, adoption, and shelter management.

### Core Features

1. User Registration & Profile Management
2. Lost & Found Animal Reporting
3. AI-Based Animal Image Matching
4. Animal Ownership Claim Verification
5. Animal Adoption Management
6. Pet Marketplace
7. Animal Rescue Request Management
8. Shelter & Medical Record Management
9. Volunteer & Donation Management
10. Admin Dashboard & Reports

## Actors and Stakeholders

| Actor | Role Description |
|---|---|
| User / Pet Owner | Reports missing or found animals, searches for pets, submits ownership claims, and applies for adoption. |
| Volunteer | Registers as a volunteer and participates in assigned rescue activities. |
| Shelter Staff | Manages shelter animals, rescue activities, and daily animal care. |
| Veterinarian | Manages animal medical records, vaccination, and treatment information. |
| System Administrator | Manages users, animal posts, ownership claims, adoption requests, rescue operations, and system activities. |

---

# 2. Project Requirements

## Actor 1: User / Pet Owner

### User Requirement 1: User Registration & Profile Management

- **System Requirement:** The system shall provide a secure user authentication and profile management system.
- **Functional Requirement:** Allow users to register, log in, log out, update profiles, change passwords, and manage personal information.
- **Non-Functional Requirement (Security):** User passwords must be securely hashed, and unauthorized access must be restricted using authentication and role-based authorization.

### User Requirement 2: Lost & Found Animal Management

- **System Requirement:** The system shall allow users to report missing and found animals with relevant information and photographs.
- **Functional Requirement:** Allow users to upload animal images, provide animal type, breed, color, location, date, and description. Users can search, filter, edit, and manage their posts.
- **Non-Functional Requirement (Usability):** The reporting process must be simple, responsive, and easy to use on mobile and desktop devices.

### User Requirement 3: AI-Based Animal Image Matching

- **System Requirement:** The system shall provide an AI-assisted image matching mechanism to compare missing pet photographs with found-animal records.
- **Functional Requirement:** Allow users to upload missing pet images, compare them with existing animal photographs, and display possible matches with similarity scores.
- **Non-Functional Requirement (Accuracy):** The matching system should provide reliable similarity results. AI-generated matches must be treated as suggestions, not final proof of animal ownership.

### User Requirement 4: Animal Ownership Claim System

- **System Requirement:** The system shall provide an ownership verification workflow for users claiming found animals.
- **Functional Requirement:** Allow users to submit ownership claims with previous pet photographs and supporting information. Administrators can review, approve, or reject claims.
- **Non-Functional Requirement (Reliability):** An animal must not be released without appropriate human verification and approval.

### User Requirement 5: Animal Adoption Management

- **System Requirement:** The system shall provide an online platform for browsing available animals and submitting adoption applications.
- **Functional Requirement:** Allow users to view animal details, submit adoption applications, and track application status. Administrators can review and manage applications.
- **Non-Functional Requirement (Availability):** Adoption information and application services should remain accessible whenever the platform is operational.

### User Requirement 6: Pet Marketplace

- **System Requirement:** The system shall provide a platform for users to publish and browse pet listings.
- **Functional Requirement:** Allow registered users to upload pet photographs, descriptions, breed, age, location, and price. Users can contact sellers and manage their listings.
- **Non-Functional Requirement (Security & Moderation):** Marketplace listings must be reviewed and moderated to prevent harmful or prohibited content.

### User Requirement 7: Animal Rescue Request Management

- **System Requirement:** The system shall allow users to submit rescue requests for injured, abandoned, or homeless animals.
- **Functional Requirement:** Allow users to submit animal photographs, rescue locations, condition descriptions, and emergency levels. Staff can assign rescue tasks and update their progress.
- **Non-Functional Requirement (Performance):** Rescue request information should be processed and displayed promptly to support timely responses.

## Actor 2: Volunteer, Shelter Staff & Veterinarian

### User Requirement 8: Volunteer Management

- **System Requirement:** The system shall provide volunteer registration and task management facilities.
- **Functional Requirement:** Allow volunteers to register, submit applications, view assigned rescue tasks, and update task progress.
- **Non-Functional Requirement (Usability):** Volunteer activities and task information must be easy to access and manage.

### User Requirement 9: Shelter & Animal Management

- **System Requirement:** The system shall maintain centralized records of animals currently under shelter care.
- **Functional Requirement:** Allow shelter staff to record animal intake, identification, condition, location, daily care, and adoption status.
- **Non-Functional Requirement (Reliability):** Animal records must remain accurate, consistent, and accessible to authorized staff.

### User Requirement 10: Animal Medical Records

- **System Requirement:** The system shall maintain medical and vaccination records for shelter animals.
- **Functional Requirement:** Allow authorized veterinarians and staff to record medical history, vaccination details, treatments, and checkup dates.
- **Non-Functional Requirement (Privacy):** Medical information must only be accessible to authorized personnel.

### User Requirement 11: Donation Management

- **System Requirement:** The system shall provide donation campaign and donation record management facilities.
- **Functional Requirement:** Display donation campaigns, record donor information, maintain donation history, and generate donation reports.
- **Non-Functional Requirement (Transparency):** Donation information and fund usage records should be maintained accurately.

## Actor 3: System Administrator

### Admin Requirement 12: Secure Dashboard & Analytics

- **System Requirement:** The system shall provide a secure administrative dashboard with role-based access control and JWT authentication.
- **Functional Requirement:** Display system statistics, user information, animal records, rescue activities, adoption requests, and donation reports.
- **Non-Functional Requirement (Security):** All administrative operations must verify user authorization to prevent unauthorized access.

### Admin Requirement 13: User & Content Management

- **System Requirement:** The system shall allow administrators to manage registered users and user-generated content.
- **Functional Requirement:** Allow administrators to view, update, approve, suspend, or remove user accounts and moderate animal posts.
- **Non-Functional Requirement (Maintainability):** Administrative operations should be organized and easy to maintain.

### Admin Requirement 14: Claim & Adoption Verification

- **System Requirement:** The system shall provide centralized management of ownership claims and adoption applications.
- **Functional Requirement:** Allow administrators to review applications, verify submitted information, approve or reject requests, and update their statuses.
- **Non-Functional Requirement (Reliability):** All verification decisions and status changes should be recorded accurately.

### Admin Requirement 15: Rescue & Shelter Administration

- **System Requirement:** The system shall provide administrative control over rescue operations and shelter activities.
- **Functional Requirement:** Allow administrators to assign rescue tasks, manage shelter animals, monitor medical records, and track rescue progress.
- **Non-Functional Requirement (Performance):** The dashboard should display updated operational information without unnecessary delays.

### Admin Requirement 16: Reports & System Management

- **System Requirement:** The system shall generate reports and provide centralized system management facilities.
- **Functional Requirement:** Allow administrators to generate reports about users, animals, rescues, adoptions, volunteers, and donations, with filtering and export options.
- **Non-Functional Requirement (Scalability):** The system should support increasing users, animal records, and future modules.

---

# 3. Project Timeline (3.5 Months Sprint Plan)

To ensure successful project completion, development is divided into seven two-week sprints, followed by final defense preparation.

| Phase | Duration | Development Activities |
|---|---|---|
| Sprint 1: Planning & Requirements | Weeks 1–2 | Finalize project scope, feasibility study, SRS documentation, and system requirements. |
| Sprint 2: Architecture & UI Design | Weeks 3–4 | Design UI, Use Case Diagram, DFD, ER Diagram, and MongoDB schemas. |
| Sprint 3: Authentication & Animal Management | Weeks 5–6 | Develop user registration, login, profiles, animal listing, and Lost & Found modules. |
| Sprint 4: Claim & Adoption System | Weeks 7–8 | Implement ownership claims, image upload, adoption applications, and admin verification. |
| Sprint 5: Rescue & Shelter Management | Weeks 9–10 | Develop rescue requests, volunteer management, shelter records, and medical records. |
| Sprint 6: AI & Advanced Features | Weeks 11–12 | Implement AI-assisted image matching, pet marketplace, donation management, and notifications. |
| Sprint 7: Testing & Deployment | Week 13 | Perform system testing, fix bugs, improve security, and deploy the application. |
| Final Defense Preparation | Week 14 | Finalize project documentation, presentation slides, and live demonstration. |
