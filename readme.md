# Shuttle Bus Booking System

A full-stack Shuttle Bus Booking System built with Next.js for the frontend, Spring Boot for the backend, and MySQL for database management.

## Technologies Used

### Frontend
- Next.js
- React
- JavaScript / TypeScript
- Tailwind CSS
- Axios

### Backend
- Java 21
- Spring Boot
- Spring Data JPA
- Spring Web
- Maven

### Database
- MySQL
- phpMyAdmin

### Tools
- Git and GitHub
- Postman
- VS Code
- IntelliJ IDEA

## Project Structure

```text
shuttle-bus-booking-system/
├── frontend/          # Next.js application
├── backend/           # Spring Boot application
├── .gitignore
└── README.md
```

## Requirements

Install the following before running the project:

- Node.js 24 or later
- npm
- Java JDK 21
- MySQL
- Maven
- Git

## 1. Clone the Repository

```bash
git clone https://github.com/Rith0068/shuttle-bus-booking-system.git
```

Move into the project:

```bash
cd shuttle-bus-booking-system
```

## 2. Frontend Setup

Move into the frontend folder:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## 3. Database Setup – MySQL

### Step 1: Open MySQL

```bash
sudo mysql -u root -p
```

### Step 2: Create the Database

```sql
CREATE DATABASE shuttle_bus_DB;
```

### Step 3: Create a MySQL User

```sql
CREATE USER 'shuttle'@'localhost'
IDENTIFIED BY 'shuttle12345';
```

### Step 4: Grant Database Permissions

```sql
GRANT ALL PRIVILEGES ON shuttle_bus_DB.*
TO 'shuttle'@'localhost';

FLUSH PRIVILEGES;
```

### Step 5: Check Permissions

```sql
SHOW GRANTS FOR 'shuttle'@'localhost';
```

Exit MySQL:

```sql
EXIT;
```

## 4. Connect MySQL with Spring Boot

Follow these steps to connect your Spring Boot backend to the MySQL database.

### Step 1: Add Dependencies

Open your backend `pom.xml` file.

Add these dependencies inside the `<dependencies>` section:

```xml
<!-- Spring Data JPA -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>

<!-- MySQL Database Driver -->
<dependency>
    <groupId>com.mysql</groupId>
    <artifactId>mysql-connector-j</artifactId>
    <scope>runtime</scope>
</dependency>
```

**What do these dependencies do?**

- `spring-boot-starter-data-jpa`: Allows Spring Boot to communicate with the database using Java entities and repositories.
- `mysql-connector-j`: Allows Java applications to connect to MySQL.

### Step 2: Configure application.properties

Open:

```text
backend/src/main/resources/application.properties
```

Add the following configuration:

```properties
# Application Name
spring.application.name=shuttle-bus-booking-system

# Server Port
server.port=8080

# MySQL Database Connection
spring.datasource.url=jdbc:mysql://localhost:3306/shuttle_bus_DB
spring.datasource.username=shuttle
spring.datasource.password=${DB_PASSWORD}

# MySQL Driver
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# JPA Configuration
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
```

### Step 3: Set Your Database Password

Before starting Spring Boot, set the environment variable in your terminal:

```bash
export DB_PASSWORD='shuttle12345'
```
The `${DB_PASSWORD}` value in `application.properties` tells Spring Boot to read the password from the environment variable.

### Step 4: Understand the Database URL

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/shuttle_bus_DB
```

Explanation:

| Part | Meaning |
|---|---|
| `jdbc:mysql` | Connect using the MySQL JDBC driver |
| `localhost` | MySQL is running on your local computer |
| `3306` | Default MySQL port |
| `shuttle_bus_DB` | Name of your database |

### Step 5: Run Spring Boot

Move into the backend folder:

```bash
cd backend
```

Run the application:

```bash
./mvnw spring-boot:run
```

If you do not have Maven Wrapper installed, use:

```bash
mvn spring-boot:run
```

### Step 6: Check the Connection

When Spring Boot starts successfully, check the terminal logs.

Look for a successful database connection and Hibernate initialization. If the database connection fails, Spring Boot will usually show an error explaining the problem.

You can also open phpMyAdmin and check whether your application tables have been created.

**Note:** `spring.jpa.hibernate.ddl-auto=update` allows Hibernate to create or update tables based on your entity classes. This is convenient during development. For production, use a controlled database migration strategy.

## 5. Run Frontend and Backend Together

Open two terminals.

**Terminal 1 – Frontend**

```bash
cd frontend
npm run dev
```

Frontend:

```text
http://localhost:3000
```

**Terminal 2 – Backend**

```bash
cd backend
export DB_PASSWORD='YOUR_DB_PASSWORD'
./mvnw spring-boot:run
```

Backend:

```text
http://localhost:8080
```

## 6. Connect Frontend to Backend

Create or update the frontend `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080/api
```

Your frontend API service can read this variable to send HTTP requests to Spring Boot.

For example:

```javascript
const API_URL = process.env.NEXT_PUBLIC_API_URL;
```

Make sure your Spring Boot controllers use the correct API paths and that CORS allows requests from `http://localhost:3000`.

Restart the Next.js development server after changing `.env.local`.

## 7. Git Commands

Check your changes:

```bash
git status
```

Add both frontend and backend:

```bash
git add frontend/ backend/ README.md .gitignore
```

Commit:

```bash
git commit -m "Initial shuttle bus booking system setup"
```

Push to GitHub:

```bash
git push origin main
```

---

## Important Notes

- Do not commit real database passwords to GitHub.
- Keep `.env.local` and other secret configuration files out of Git.
- Use environment variables for database credentials.
- Make sure MySQL is running before starting Spring Boot.
- Make sure the database name, username, and password match your MySQL configuration.
- Use Postman to test your backend API endpoints.