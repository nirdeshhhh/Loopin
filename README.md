# Loopin ➰

Loopin is a full-stack social networking web application designed to help people find their tribe and share their hobbies. Whether you want to read more, learn to code, or start running, Loopin connects you with a community doing the exact same thing.

## 💡 The Problem it Solves
People often struggle to stick to new hobbies or personal goals because doing it alone can feel isolating. Traditional habit trackers focus heavily on "discipline," "pressure," and "streaks," which often leads to burnout. 

**Loopin takes a different approach:** It focuses on community. By joining "Loops" (groups based on shared interests), users can check in daily, see what others are working on, and cheer each other on. It replaces the anxiety of solo habit tracking with the warmth of a supportive community.

---

## ✨ Key Features
*   **Create & Join Loops:** Users can browse public groups or create private, invite-only loops for specific hobbies (e.g., "Morning Run Club" or "Night Owl Coders").
*   **Daily Check-ins:** Users log their daily activities within their loops to share their progress with the group.
*   **Global Leaderboards:** A dynamic ranking system powered by MongoDB aggregation pipelines that tracks community engagement and total check-ins.
*   **Activity Feed:** A centralized feed where users can view updates and check-ins from all the loops they are participating in.
*   **Optimistic UI Updates:** A lightning-fast user experience leveraging React state to provide instant visual feedback (like joining a group) without waiting for background network requests.
*   **Secure Authentication:** JWT-based authentication for secure user registration and login.
*   **Image Uploads:** Seamless profile and cover photo uploads managed via Cloudinary.

---

## 🛠️ Tech Stack
*   **Frontend:** React, Tailwind CSS, Lucide Icons, Vite
*   **Backend:** Node.js, Express.js
*   **Database:** MongoDB, Mongoose
*   **Authentication:** JSON Web Tokens (JWT)
*   **Cloud Storage:** Cloudinary (for image hosting)

---

## 🚀 How to Run Locally

Follow these steps to get a local copy up and running on your machine.

### Prerequisites
*   [Node.js](https://nodejs.org/) installed on your machine.
*   A [MongoDB](https://www.mongodb.com/) account and cluster URL.
*   A [Cloudinary](https://cloudinary.com/) account for image uploads.

### 1. Clone the repository
```bash
git clone https://github.com/your-username/loopin.git
cd loopin
