# SplitSettle - Shareable Group Expense Manager

**Live Demo:** [**https://splitsettle-47r6.onrender.com**](https://splitsettle-47r6.onrender.com)

A full-stack web application designed to simplify group expenses. SplitSettle allows users to create a detailed record of a shared bill and generate a unique, shareable link for all participants to view and settle their share using a secure, sandboxed PayPal integration.

This project was built to solve a common real-world problem in the P2P payment space, demonstrating a complete end-to-end understanding of modern web development, from UI design to backend API creation and database management.

![SplitSettle Screenshot](https://i.imgur.com/your-screenshot-url.png)
*(**Action Required:** Please take a screenshot of your deployed application and replace the URL above to showcase your project visually.)*

---

## Features

* **Polished & Responsive UI:** A clean, attractive, and fully responsive user interface built with Bootstrap 5, providing a seamless experience on any device.
* **Dynamic Bill Calculation:** A user-friendly form to input bill details, select a tip percentage, and add participants in real-time.
* **Save & Share Functionality:** Persists the split event details to a MongoDB database and generates a unique, shareable URL for the group.
* **Shareable Payment Pages:** Each unique URL leads to a clean summary page listing all participants and their amount owed.
* **Hybrid Payment System:**
    * **Real PayPal Integration:** Utilizes the official PayPal Checkout SDK to process real (sandboxed) payments, demonstrating secure, third-party API integration.
    * **Simulated Payment Flow:** Includes a "Simulate Payment" option with a modal to demonstrate UI/UX prototyping and frontend state management skills.
* **Real-Time Status Updates:** Payment status (`isPaid`) is saved to the database and reflected instantly on the shareable page for all users to see, without needing a page refresh.
* **RESTful API:** A backend built with Node.js and Express.js provides clear endpoints for creating (`POST`) and retrieving (`GET`) split data, as well as handling payment captures.

---

## Tech Stack

| Category     | Technology                                    |
| ------------ | --------------------------------------------- |
| **Frontend** | HTML5, CSS3, Bootstrap 5, Vanilla JavaScript (ES6+) |
| **Backend** | Node.js, Express.js                           |
| **Database** | MongoDB (with Mongoose)                       |
| **Payment** | PayPal Checkout Server-Side SDK               |
| **Deployment**| Render (for hosting), MongoDB Atlas (for database) |

---

## File Structure

The project is organized with a clear separation between the server-side and client-side code.
```
SplitSettle/
├── public/                # All frontend files served to the user
│   ├── index.html         # The main page to create a new split
│   ├── split.html         # The template for the shareable view page
│   ├── style.css          # Shared styles for both pages
│   ├── script.js          # Logic for the main creation page
│   └── split.js           # Logic for the shareable view page
│
├── models/                # MongoDB data schema definitions
│   └── Split.js           # Defines the 'Split' and 'Participant' schemas
│
├── .env                   # For storing secret keys (API credentials, DB URI)
├── .gitignore             # To ignore node_modules and .env
├── package.json           # Project metadata and dependencies
└── server.js              # The main Node.js/Express server application
```
---

## How to Clone and Run Locally

Follow these steps to get the project running on your local machine for development and testing.

### 1. Prerequisites

Make sure you have the following software installed on your system:
* [Node.js](https://nodejs.org/) (which includes npm)
* [MongoDB Community Server](https://www.mongodb.com/try/download/community)

### 2. Clone the Repository

Open your terminal and run the following command to clone the project:
```bash
git clone [https://github.com/Anmol-Mittal30/SplitSettle.git](https://github.com/Anmol-Mittal30/SplitSettle.git)
```

2.  **Navigate to the project directory:**
    ```bash
    cd SplitSettle
    ```
3.  **Install dependencies:**
    ```bash
    npm install
    ```
4.  **Create a `.env` file** in the root of the project and add the following environment variables. You must replace the placeholder values with your own API keys and secrets.
    ```env
    # MongoDB Connection URL (local or from Atlas)
    MONGO_URL=mongodb://127.0.0.1:27017/splitsettle

 # PayPal Client ID
    PAYPAL_CLIENT_ID=your_paypal_client_id

 # PayPal Secret ID
    PAYPAL_SECRET=your_paypal_secret_id
    ```

5.  **Run the application:**
    ```bash
    nodemon server.js
    ```
## 📬 Contact

**Anmol Mittal**
* **Email:** `mittalanmol0309@gmail.com`
* **GitHub:** [Anmol-Mittal30](https://github.com/Anmol-Mittal30)
* **LinkedIn:** [anmol-mittal-268a57289](https://www.linkedin.com/in/anmol-mittal-268a57289/)

## 📝 License

This project is licensed under the MIT License. See the `LICENSE` file for details.

    
