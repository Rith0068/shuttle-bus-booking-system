# Shuttle Bus Booking System

A full-stack Shuttle Bus Booking System built with **Next.js** for the frontend, **Spring Boot** for the backend, and **MySQL** for database management.

## Technologies Used

**Frontend**
- Next.js
- React
- JavaScript / TypeScript
- Tailwind CSS
- Axios

**Backend**
- Java 21
- Spring Boot
- Spring Web
- Spring Data JPA
- Maven

**Database**
- MySQL
- phpMyAdmin

**Tools**
- Git & GitHub
- Postman
- VS Code
- IntelliJ IDEA

## Project Structure

```text
shuttle-bus-booking-system/
├── frontend/              # Next.js application
├── back-end/              # Spring Boot application
├── .gitignore
└── README.md
```

## Requirements

- Node.js 24+
- npm
- Java JDK 21+
- MySQL
- Git

## 1. Clone Repository

```bash
git clone https://github.com/Rith0068/shuttle-bus-booking-system.git

cd shuttle-bus-booking-system
```

## 2. Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

Frontend URL: http://localhost:3000

## 3. Database Setup (MySQL)

Open MySQL:

```bash
sudo mysql -u root -p
```

Create the database:

```sql
CREATE DATABASE shuttle_bus_DB;
```

Create a database user:

```sql
CREATE USER 'shuttle'@'localhost' IDENTIFIED BY 'YOUR_DB_PASSWORD';
```

Grant permissions:

```sql
GRANT ALL PRIVILEGES ON shuttle_bus_DB.* TO 'shuttle'@'localhost';

FLUSH PRIVILEGES;
```

Exit MySQL:

```sql
EXIT;
```

## 4. Backend Configuration (Spring Boot)

Open:

```text
back-end/src/main/resources/application.properties
```

Configure your database connection:

```properties
# Application Configuration
spring.application.name=back-end
server.port=8080

# MySQL Configuration
spring.datasource.url=jdbc:mysql://localhost:3306/shuttle_bus_DB
spring.datasource.username=shuttle
spring.datasource.password=${DB_PASSWORD}
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# JPA Configuration
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
```

Set your database password:

```bash
export DB_PASSWORD='YOUR_DB_PASSWORD'
```

## 5. Run Backend

Open a new terminal:

```bash
cd back-end
```

Build the project:

```bash
./mvnw clean package
```

Run Spring Boot:

```bash
./mvnw spring-boot:run
```

Or run the generated JAR:

```bash
java -jar target/back-end-0.0.1-SNAPSHOT.jar
```

Backend URL: http://localhost:8080

## 6. Connect Frontend to Backend

Create `.env.local` inside the frontend folder:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080/api
```

Use the environment variable in your frontend:

```javascript
const API_URL = process.env.NEXT_PUBLIC_API_URL;
```

Make sure your Spring Boot backend allows CORS requests from:

```text
http://localhost:3000
```

Restart Next.js after changing `.env.local`.

## 7. Run Both Applications

Open two terminals.

**Terminal 1 – Frontend**

```bash
cd frontend
npm run dev
```

**Terminal 2 – Backend**

```bash
cd back-end
export DB_PASSWORD='YOUR_DB_PASSWORD'
./mvnw spring-boot:run
```

## 8. Git Commands

Check changes:

```bash
git status
```

Add project files:

```bash
git add .
```

Commit changes:

```bash
git commit -m "Initial shuttle bus booking system setup"
```

Push to GitHub:

```bash
git push origin main
```

## Important Notes

- Make sure MySQL is running before starting Spring Boot.
- Do not upload database passwords or secret files to GitHub.
- Keep `.env.local` and other secret configuration files in `.gitignore`.
- Use Postman to test backend API endpoints.
- `spring.jpa.hibernate.ddl-auto=update` automatically updates database tables based on your entity classes. Use database migrations for production.