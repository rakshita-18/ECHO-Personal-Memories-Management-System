ECHO – How to Run the Project

This guide explains how to set up and run the ECHO Personal Memories Management System on a local Windows computer.
1. Prerequisites
Install Java JDK 17 or later, MySQL Server, MySQL Workbench (recommended),
 and Maven or use the Maven Wrapper included in the project. An IDE such as IntelliJ IDEA or Eclipse is also recommended.
Verify Java:
java -version
Verify Maven if installed globally:
mvn -version
2. Open the Project
If the project is hosted on GitHub:
git clone https://github.com/YOUR_USERNAME/ECHO-Memories.git
cd ECHO-Memories
Alternatively, open the downloaded project folder containing pom.xml in your IDE.
Typical structure:

ECHO-Memories/
├── src/
├── pom.xml
├── .gitignore
├── README.md
└── frontend/

3. Start MySQL
Start MySQL Server and open MySQL Workbench.
Create the database:
CREATE DATABASE echo_db;
Then:
USE echo_db;
With JPA/Hibernate configured using spring.jpa.hibernate.ddl-auto=update,
the required tables can be created or updated automatically when the application starts.

4. Configure Database Connection
Open:
src/main/resources/application.properties
Example:
spring.datasource.url=jdbc:mysql://localhost:3306/echo_db
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
Replace YOUR_MYSQL_PASSWORD with your local MySQL password.
Do not commit real passwords or secrets to GitHub. Environment variables are recommended for sensitive configuration.

6. Configure File Upload Limits
For photo and video uploads, make sure the multipart limits are sufficient:
spring.servlet.multipart.max-file-size=500MB
spring.servlet.multipart.max-request-size=1GB
Change these values according to your requirements.

6. Run Spring Boot

From an IDE
Open the main Spring Boot application class and run it.
Example:

@SpringBootApplication
public class EchoApplication {

    public static void main(String[] args) {
        SpringApplication.run(
            EchoApplication.class,
            args
        );
    }
}

With Maven

From the folder containing pom.xml:

mvn spring-boot:run

Windows Maven Wrapper

If the project contains Maven Wrapper:

mvnw.cmd spring-boot:run

By default, Spring Boot runs at:

http://localhost:8080

7. Run the Frontend

Keep Spring Boot running.

Open the ECHO frontend using the method configured in the project. If the frontend is served separately, make sure its JavaScript API base URL points to the backend:

const API_BASE_URL = "http://localhost:8080";

The frontend communicates with REST APIs such as:

http://localhost:8080/api/users
http://localhost:8080/api/photos
http://localhost:8080/api/videos

Use the actual endpoints implemented in the project when testing.

8. Test the Application

The normal workflow is:

Start MySQL
    ↓
Create echo_db
    ↓
Start Spring Boot
    ↓
Backend runs on port 8080
    ↓
Open ECHO frontend
    ↓
Register / Login
    ↓
Upload photos or videos
    ↓
Create / Open albums
    ↓
View, Download and Delete media

REST APIs can also be tested with Postman.

Example:

GET http://localhost:8080/api/photos?userId=1

9. Uploaded Media

Uploaded files are stored on the server:

uploads/
├── photos/
└── videos/

The database stores the media metadata and file path, while the actual media remains in file storage.

Do not commit personal photos, videos, or large uploaded files to GitHub. Add uploads/ to .gitignore.

10. Common Problems

MySQL connection error

Check that MySQL is running and that the database name, username, password, and port 3306 are correct.

Port 8080 already in use

Stop the application using port 8080 or change the port:

server.port=8081

Then update the frontend API URL accordingly.

413 Request Entity Too Large

Increase the multipart limits:

spring.servlet.multipart.max-file-size=500MB
spring.servlet.multipart.max-request-size=1GB

Restart Spring Boot after changing the configuration.

404 Not Found

Check that Spring Boot is running, the port is correct, and the URL matches the controller mapping.

Could not fetch

Check that Spring Boot is running, API_BASE_URL is correct, the endpoint exists, and the backend console does not show an exception.

11. Stopping the Application

To stop Spring Boot from the terminal:

Ctrl + C

MySQL can be stopped separately when it is no longer required.

12. Quick Start

For future runs:

1. Start MySQL
2. Make sure echo_db exists
3. Open the ECHO project
4. Check application.properties
5. Run Spring Boot
6. Wait for port 8080
7. Open the frontend
8. Login/Register
9. Use ECHO

13. Developer Notes

ECHO is a local Java/Spring Boot learning and portfolio project. It demonstrates the complete flow from frontend requests to REST controllers, business logic, JPA/Hibernate repositories, MySQL persistence, and server-side media storage.

For production deployment, additional configuration would be required for authentication, secrets management, cloud file storage, HTTPS, hosted databases, and production-level security.
