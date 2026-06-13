# Student Enrollment Management System (EduEnroll) 🎓

[![JsonPowerDB](https://img.shields.io/badge/Database-JsonPowerDB-blue.svg)](https://login2explore.com/jpdb/)
[![HTML5](https://img.shields.io/badge/Frontend-HTML5%20%7C%20CSS3%20%7C%20JS-orange.svg)]()
[![Bootstrap](https://img.shields.io/badge/Styling-Bootstrap%205-purple.svg)]()
[![License](https://img.shields.io/badge/License-MIT-green.svg)]()

A dynamic, serverless web application built for seamless student enrollment and record management. Powered by **JsonPowerDB**, this project demonstrates real-time database operations, smart data retrieval, and dynamic UI rendering without the need for a traditional backend server. 

Developed as part of the **Login2Explore JsonPowerDB Internship Selection Round**.

---

## 📖 Project Overview

EduEnroll is a complete Student Enrollment Management System that allows users to seamlessly register new students, fetch existing student data, and update records in real-time. 

By leveraging JsonPowerDB's REST API capabilities via AJAX, this application eliminates the need for complex backend configurations while ensuring blazing fast data retrieval and manipulation. The intuitive, modern SaaS-style dashboard provides clear visibility into current system statistics and recent enrollments.

---

## ✨ Features

1. **Student Enrollment Form**: Complete registration process capturing Roll Number, Full Name, Class, Birth Date, Address, and Enrollment Date.
2. **Smart Primary Key Search**: Enter a Roll Number, and the system automatically queries JsonPowerDB. Existing data is instantly populated into the form.
3. **Save Student Record**: New student data is securely stored in JsonPowerDB.
4. **Update Student Record**: Existing student records can be retrieved and effortlessly updated.
5. **Dashboard Statistics**: Live tracking for *Total Students*, *Today's Enrollments*, and real-time *System Status*.
6. **Student Records Section**: A dynamic data table displaying enrolled students with instant search functionality.
7. **Robust Form Validation**: Client-side validation prevents the submission of incomplete or empty mandatory fields.
8. **Reset Functionality**: One-click form reset to clear inputs and return the system to its initial state.
9. **Real-Time Database Integration**: Serverless architecture utilizing AJAX to communicate directly with JsonPowerDB without a traditional backend.
10. **Responsive UI**: A professional, desktop- and laptop-friendly card-based interface designed with modern CSS and Bootstrap 5.

---

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6)
- **Styling**: Bootstrap 5
- **Communication**: AJAX (jQuery)
- **Database**: JsonPowerDB (JPDB)
- **Integration**: [JPDB Commons Library](https://login2explore.com/jpdb/resources/js/0.0.3/jpdb-commons.js)

---

## 🗄️ Database Information

- **Database Name**: `SCHOOL-DB`
- **Relation Name**: `STUDENT-TABLE`
- **Primary Key**: `Roll-No`
- **Database Engine**: JsonPowerDB

---

## ⚙️ Application Workflow

The application follows a strict, user-friendly state management workflow:

1. **Initial State (Page Load)**:
   - Only the **Roll Number** input is active. All other fields and action buttons remain disabled.
2. **Data Lookup**:
   - The user inputs a Roll Number. Upon moving to the next field, the system queries JsonPowerDB.
3. **If Record DOES NOT Exist (New Student)**:
   - The system enables all input fields and the **Save** button.
   - The user fills in the details.
   - Upon clicking Save, the record is pushed to JsonPowerDB.
4. **If Record EXISTS (Existing Student)**:
   - The system automatically retrieves the data and populates the form fields.
   - The Roll Number is locked, while other fields remain editable.
   - The **Update** button is enabled, allowing the user to modify the record.
5. **Reset Action**:
   - Clicking Reset clears all data and reverts the form to the Initial State.

---

## 🚀 Why JsonPowerDB?

JsonPowerDB is a Real Time, Data Caching, Schema-free, Simple to Use, Lightweight Database. 

- **Schema-free NoSQL database**: Adapts to unstructured data formats efficiently.
- **Fast and lightweight**: Engineered for high-speed indexing and fast retrieval.
- **REST API based**: Communicate over standard HTTP—no driver or ORM installation needed.
- **Easy integration using AJAX**: Perfect for frontend-heavy projects.
- **No backend setup required**: Allows frontend applications to interact directly with the database.
- **Real-time CRUD operations**: Instant data persistence and updates.

---

## 💻 Installation & Usage

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/Student-Enrollment-Management-System-JPDB.git
   ```
2. **Navigate to the project directory:**
   ```bash
   cd Student-Enrollment-Management-System-JPDB
   ```
3. **Launch the application:**
   - You can simply open `index.html` in any modern web browser.
   - Alternatively, serve it using a local server (e.g., Live Server extension in VS Code).

*Note: Since the application relies on an external API (JsonPowerDB), an active internet connection is required to fetch and save records.*

---

## 📁 Project Structure

```text
Student-Enrollment-Management-System-JPDB/
│
├── css/
│   └── style.css          # Custom styling and modern SaaS dashboard theme
├── js/
│   └── student.js         # Core application logic and JPDB API integration
├── screenshots/           # Application screenshots for documentation
├── index.html             # Main application interface
└── README.md              # Project documentation
```

---

## 📸 Screenshots

### 1. Home Dashboard
![Home Dashboard](/screenshots/dashboard.png)

### 2. Student Enrollment Form
![Student Enrollment Form](/screenshots/enrollment-form.png)

### 3. Student Records
![Student Records](/screenshots/student-records.png)

---

## 🔮 Future Enhancements

- **Data Export**: Export student records to CSV/Excel formats.
- **Pagination**: Implement server-side pagination for massive datasets.
- **Authentication**: Add admin login functionality to secure the dashboard.
- **Dark Mode**: Introduce a UI toggle for a dark theme experience.

---

## 🧑‍💻 Author

**Dashwanth Madduri**  
*B.Tech Computer Science Engineering*  
*Woxsen University*

---

## 📜 License

This project is open-source and available under the [MIT License](LICENSE).
