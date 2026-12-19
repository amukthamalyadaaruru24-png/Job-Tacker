
# JobTracker – Full-Stack Job Application Tracker

JobTracker is a full-stack web application that helps students manage and track their job applications in one place.

The application allows users to view available jobs, apply for jobs, manage applications, update application statuses, and monitor their application progress through a dashboard.

## Features

- Display available jobs from MySQL database.
- Apply for available jobs.
- Prevent duplicate job applications.
- View all submitted applications.
- Update application details and status.
- Delete job applications.
- Dashboard with application statistics.
- React frontend integrated with Flask REST API.
- MySQL database for storing application data.

## Technologies Used

### Frontend
- React.js
- JavaScript
- HTML
- CSS

### Backend
- Python
- Flask
- Flask-CORS
- REST API

### Database
- MySQL

### Tools
- Visual Studio Code
- MySQL Workbench
- Git
- GitHub

## Project Structure

```text
jobtracker/
│
├── backend/
│   ├── app.py
│   ├── db.py
│   ├── requirements.txt
│   └── test-db.py
│
├── public/
│   └── index.html
│
├── src/
│   ├── components/
│   ├── data/
│   ├── hooks/
│   ├── styles/
│   ├── utils/
│   ├── constants.js
│   ├── App.jsx
│   ├── index.css
│   └── index.js
│
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

```bash
cd jobtracker
```

### 2. Frontend Setup

Install dependencies:

```bash
npm install
```

Start the React application:

```bash
npm start
```

Frontend runs at:

http://localhost:3000

### 3. Backend Setup

Navigate to the backend folder:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 4. Database Configuration

- Install MySQL.
- Create a database named `job_portal`.
- Set up the required database tables.
- Configure your database credentials in the backend `.env` file.

Example `.env` configuration:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=job_portal
```

**Note:** Never upload your actual `.env` file or database credentials to GitHub.

### 5. Run the Backend

From the backend folder:

```bash
python app.py
```

The Flask backend runs at:

http://127.0.0.1:5000

## Application Workflow

1. React displays the available jobs.
2. Flask REST APIs communicate with the MySQL database.
3. Users can apply for jobs.
4. Application information is stored in MySQL.
5. Users can view, update, and delete their applications.
6. Dashboard statistics display application progress.

## Future Improvements

- User authentication and authorization.
- Deploy the application online.
- Improve dashboard analytics.
- Add additional job management features.

## Author

Developed as a Full-Stack Development Project.

## License

This project is created for educational and portfolio purposes.