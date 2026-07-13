# PiggyMetrics – Personal Finance Microservices Platform

Welcome to the **PiggyMetrics** simplified personal finance microservices platform. This project has been specifically designed to demonstrate clean, modern cloud-native architectural patterns using **Spring Boot 3.x, React.js, PostgreSQL, and Docker**. 

It serves as an excellent reference project for technical interviews, illustrating service discovery, load-balanced routing, inter-service communication, fault tolerance, and independent database schemas.

---

## 🏗️ Architecture Overview

The system is split into **5 core services** coordinating with each other:

```mermaid
graph TD
    React[React Frontend: Port 5173] -->|API Calls| Gateway[Gateway Service: Port 8080]
    
    subgraph Spring Cloud Infrastructure
        Registry[Eureka Registry: Port 8761] <--> Gateway
        Registry <--> Account[Account Service: Port 8081]
        Registry <--> Stats[Statistics Service: Port 8082]
        Registry <--> Notify[Notification Service: Port 8083]
    end
    
    subgraph Inter-Service Communication
        Account -.->|OpenFeign| Notify
        Stats -.->|OpenFeign + Resilience4j| Account
    end
    
    subgraph Databases
        Account -->|JPA| DB1[(account_db)]
        Stats -->|JPA| DB2[(statistics_db)]
        Notify -->|JPA| DB3[(notification_db)]
    end
```

### Services Description
1. **Registry Service (Eureka Server)**: Handles service discovery. Every microservice registers itself here dynamically.
2. **Gateway Service (Spring Cloud Gateway)**: Single entry point. Routes requests (`/accounts/**`, `/statistics/**`, `/notifications/**`) to registered microservices using load balancing (`lb://`).
3. **Account Service**: Port `8081`. Manages user account profiles, incomes, expenses, and savings goals. Backed by PostgreSQL (`account_db`).
4. **Statistics Service**: Port `8082`. Collects transactional data from the Account Service, stores historical datapoints in `statistics_db`, and calculates trends.
5. **Notification Service**: Port `8083`. Logs alerts in `notification_db` when a user's expenses exceed their income or if savings fall behind goals.

---

## 💡 Key Cloud-Native Concepts Implemented

### 1. Service Discovery (Netflix Eureka)
Instead of hardcoding microservice IP addresses, services register with Eureka on startup. When `gateway-service` or `statistics-service` needs to contact another service, they lookup the service name dynamically.

### 2. Declarative REST Client (Spring Cloud OpenFeign)
Instead of writing boilerplate `RestTemplate` or `WebClient` code, OpenFeign allows calling other REST endpoints simply by writing a Java interface annotated with `@FeignClient(name = "service-name")`.
- *Example*: `AccountClient` in Statistics Service fetches data by defining `@GetMapping("/accounts/{username}")`.

### 3. Fault Tolerance (Resilience4j Circuit Breaker)
Implemented on the `Statistics Service`'s dependency on `Account Service`:
* If the `Account Service` crashes or experiences lag, the Circuit Breaker trips after a configured failure threshold.
* The system calls the `getFallbackStatistics` method instead, which computes financial estimates using historical data cached locally in `statistics_db`.
* This prevents cascading failures across the platform.

### 4. Database-per-Service Pattern
To ensure modular deployment and database isolation, each microservice connects to its own database schema (`account_db`, `statistics_db`, and `notification_db`) hosted in the PostgreSQL container, preventing database-level tight coupling.

### 5. Custom UI with SVG Charts (No-dependency React)
The React dashboard renders financial history trends directly using vanilla SVG line path interpolation, avoiding bulky npm charts libraries and ensuring lightning-fast load times.

---

## 🚀 How to Run the Project

### Prerequisites
* **Java 17** (or Java 21) installed on your system.
* **Docker Desktop** installed and running.

---

### Quick Launch via PowerShell
We have created automated scripts to run the platform locally on Windows.

1. **Clean & Build**:
   Open a terminal in the root folder and run the portable Maven command we set up:
   ```powershell
   .\apache-maven-3.9.6\bin\mvn clean package -DskipTests
   ```
2. **Start Services**:
   ```powershell
   .\start-all.ps1
   ```
   *This starts the PostgreSQL container, all Spring Boot JARs in the background (logging output to a new `logs/` directory), and starts the React frontend dev server.*
3. **Stop Services**:
   To shut down all background Java processes and the database:
   ```powershell
   .\stop-all.ps1
   ```

---

### Run entirely in Docker (Alternative)
*Make sure to restart Docker Desktop if you encountered database corruption errors.*
```bash
docker-compose up --build -d
```

---

## 🔍 How to Verify and Demo (Interview Flow)

1. **Check Eureka Dashboard**: Open `http://localhost:8761`. You should see `ACCOUNT-SERVICE`, `GATEWAY-SERVICE`, `STATISTICS-SERVICE`, and `NOTIFICATION-SERVICE` listed as UP.
2. **Open Dashboard**: Go to `http://localhost:5173`.
3. **Create Transactions**: Add incomes (e.g. Salary, $5000) and expenses (e.g. Rent, $1500). Verify that the Net Savings recalculate in real-time.
4. **Trigger Notification Alert**: Add an expense of $4000. Total expenses ($5500) now exceed total income ($5000). Look at the **System Alerts** card on the right—you will see a real-time warning logged by the Notification Service!
5. **Demo Circuit Breaker (Resilience4j)**:
   * Stop the `Account Service` process (or container).
   * Refresh the page or click a user.
   * You will see the **Stats Service** pill remains green, and the **Net Savings Trend** panel shows a warning: `"Resilience4j Fallback Active: Account service is currently unavailable. Using cached averages."`
   * This proves the Statistics Service handles downstream crashes gracefully without crashing the UI!

---

## 🎯 Interview Q&A Cheat Sheet

#### Q1: Why did you use Spring Cloud Gateway instead of letting the frontend talk to each microservice directly?
* **Answer**: The Gateway acts as a single point of entry. It handles cross-cutting concerns like global CORS configurations, security authentication, logging, and rate-limiting. It also abstracts the internal network layout, so the frontend only needs to talk to port `8080` instead of knowing the ports of every individual service.

#### Q2: How does OpenFeign communicate between services?
* **Answer**: OpenFeign is a declarative REST client. We create a Java interface annotated with `@FeignClient`. At runtime, Spring Cloud generates a dynamic proxy implementation of this interface. OpenFeign integrates with Eureka to resolve the service name (e.g., `account-service`) into actual IP addresses and performs load-balanced HTTP requests.

#### Q3: How did you implement database isolation?
* **Answer**: We followed the "Database-per-Service" pattern. Even though we run a single PostgreSQL container for efficiency, it runs an `init.sql` script to create three independent databases: `account_db`, `statistics_db`, and `notification_db`. Each microservice is configured with a JDBC URL targeting its specific database, ensuring they are decoupled.

#### Q4: How does the Circuit Breaker work in your Statistics Service?
* **Answer**: We annotate the statistics endpoint with Resilience4j's `@CircuitBreaker`. If calls to `AccountClient` fail (e.g., throw connection exceptions) at a rate higher than our threshold (50%), the circuit breaker changes its state to **OPEN**. In this state, future calls bypass the HTTP request entirely and execute our `getFallbackStatistics` method instead, returning calculations based on historical averages saved locally in the `datapoints` table.
