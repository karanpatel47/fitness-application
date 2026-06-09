<p align="center">
  <img src="https://img.shields.io/badge/Spring%20Boot-4.0.6-6DB33F?style=for-the-badge&logo=springboot&logoColor=white" />
  <img src="https://img.shields.io/badge/Spring%20Cloud-2025.1.1-6DB33F?style=for-the-badge&logo=spring&logoColor=white" />
  <img src="https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white" />
  <img src="https://img.shields.io/badge/Kafka-Event%20Driven-231F20?style=for-the-badge&logo=apachekafka&logoColor=white" />
  <img src="https://img.shields.io/badge/Google%20Gemini-AI%20Powered-4285F4?style=for-the-badge&logo=google&logoColor=white" />
  <img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" />
</p>

<h1 align="center">⚡ FitPulse — AI-Powered Fitness Microservices Platform</h1>

<p align="center">
  <strong>A production-grade, event-driven microservices application for fitness tracking with real-time AI-powered workout analysis, built with Spring Boot 4, Spring Cloud 2025, Apache Kafka, Google Gemini AI, and React 19.</strong>
</p>

<p align="center">
  <a href="#-architecture">Architecture</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-services-overview">Services</a> •
  <a href="#-getting-started">Getting Started</a> •
  <a href="#-api-documentation">API Docs</a> •
  <a href="#-features">Features</a> •
  <a href="#-contributing">Contributing</a>
</p>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Architecture](#-architecture)
  - [High-Level Architecture](#high-level-architecture)
  - [Service Communication Flow](#service-communication-flow)
  - [Authentication Flow](#authentication-flow)
  - [Event-Driven Pipeline](#event-driven-pipeline)
- [Tech Stack](#-tech-stack)
- [Services Overview](#-services-overview)
  - [Config Server](#1-config-server)
  - [Service Registry (Eureka)](#2-service-registry-eureka)
  - [API Gateway](#3-api-gateway)
  - [User Service](#4-user-service)
  - [Activity Service](#5-activity-service)
  - [AI Service](#6-ai-service)
  - [Frontend Application](#7-frontend-application)
- [Data Models](#-data-models)
- [API Documentation](#-api-documentation)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Infrastructure Setup](#infrastructure-setup)
  - [Keycloak Configuration](#keycloak-configuration)
  - [Running the Backend](#running-the-backend)
  - [Running the Frontend](#running-the-frontend)
- [Environment Variables](#-environment-variables)
- [Project Structure](#-project-structure)
- [Features](#-features)
- [Security](#-security)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🔎 Overview

**FitPulse** is a comprehensive, production-ready microservices platform that helps users track workouts, monitor fitness progress, and receive AI-generated personalized recommendations. The system demonstrates real-world microservices patterns including:

- **Service Discovery** with Netflix Eureka
- **Centralized Configuration** with Spring Cloud Config Server
- **API Gateway** pattern with Spring Cloud Gateway (WebFlux)
- **Event-Driven Architecture** with Apache Kafka
- **OAuth2/OIDC Security** with Keycloak (PKCE flow)
- **AI Integration** with Google Gemini API
- **Polyglot Persistence** — PostgreSQL (relational) + MongoDB (document)
- **Automatic User Provisioning** via JWT-based gateway filter

---

## 🏗 Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                       │
│  ┌──────────────────────────────────────────────────────────────────────────┐   │
│  │                    React 19 + Vite (Port 5173)                          │   │
│  │          Redux Toolkit  │  React Router  │  Recharts                    │   │
│  │          OAuth2 PKCE    │  Axios         │  Lucide Icons                │   │
│  └────────────────────────────────┬─────────────────────────────────────────┘   │
└───────────────────────────────────┼─────────────────────────────────────────────┘
                                    │ HTTP (Bearer Token)
┌───────────────────────────────────▼─────────────────────────────────────────────┐
│                           SECURITY LAYER                                        │
│  ┌──────────────────────────────────────────────────────────────────────────┐   │
│  │                    Keycloak IAM (Port 8181)                              │   │
│  │         Realm: fitness-app  │  Client: oauth2-pkce-client               │   │
│  │         OpenID Connect      │  JWT Token Issuance                       │   │
│  └──────────────────────────────────────────────────────────────────────────┘   │
└───────────────────────────────────┬─────────────────────────────────────────────┘
                                    │ JWT Validation
┌───────────────────────────────────▼─────────────────────────────────────────────┐
│                          GATEWAY LAYER                                          │
│  ┌──────────────────────────────────────────────────────────────────────────┐   │
│  │               Spring Cloud Gateway (Port 8080)                          │   │
│  │     ┌────────────────┐  ┌──────────────────┐  ┌──────────────────┐     │   │
│  │     │ OAuth2 Resource│  │  KeyCloak User   │  │  Route Predicate │     │   │
│  │     │ Server (JWT)   │  │  Sync Filter     │  │  Definitions     │     │   │
│  │     └────────────────┘  └──────────────────┘  └──────────────────┘     │   │
│  │                                                                          │   │
│  │     Routes: /api/users/** → USER-SERVICE                                │   │
│  │             /api/activities/** → ACTIVITY-SERVICE                        │   │
│  │             /api/recommendations/** → AI-SERVICE                        │   │
│  └──────────────────────────────────────────────────────────────────────────┘   │
└───────┬──────────────────────┬──────────────────────────┬───────────────────────┘
        │                      │                          │
┌───────▼──────────┐  ┌───────▼──────────┐  ┌────────────▼─────────────┐
│  USER SERVICE    │  │ ACTIVITY SERVICE │  │      AI SERVICE          │
│  (Port 8081)     │  │  (Port 8082)     │  │      (Port 8083)         │
│                  │  │                  │  │                          │
│  ┌────────────┐  │  │  ┌────────────┐  │  │  ┌──────────────────┐   │
│  │ PostgreSQL │  │  │  │  MongoDB   │  │  │  │    MongoDB       │   │
│  │ user-fitness│  │  │  │ aiactivity │  │  │  │ airecommendation │   │
│  │            │  │  │  │ fitness    │  │  │  │ fitness          │   │
│  └────────────┘  │  │  └────────────┘  │  │  └──────────────────┘   │
│                  │  │        │          │  │         ▲               │
│  JPA/Hibernate   │  │        │ Kafka    │  │         │ Kafka        │
│  Bean Validation │  │        │ Producer │  │         │ Consumer     │
└──────────────────┘  │        ▼          │  │         │               │
                      │  ┌────────────┐   │  │  ┌──────────────────┐   │
                      │  │   Kafka    │───┼──┼─▶│ Activity Message │   │
                      │  │  Broker    │   │  │  │    Listener      │   │
                      │  └────────────┘   │  │  └───────┬──────────┘   │
                      └──────────────────┘  │          │               │
                                             │          ▼               │
                                             │  ┌──────────────────┐   │
                                             │  │  Google Gemini   │   │
                                             │  │  API (AI/LLM)    │   │
                                             │  └──────────────────┘   │
                                             └─────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────┐
│                        INFRASTRUCTURE LAYER                                     │
│  ┌──────────────────┐  ┌──────────────────┐                                    │
│  │  Config Server   │  │  Eureka Server   │                                    │
│  │  (Port 8888)     │  │  (Port 8761)     │                                    │
│  │  Native Profile  │  │  Service Registry│                                    │
│  └──────────────────┘  └──────────────────┘                                    │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### Service Communication Flow

```
┌──────────┐    ┌─────────┐    ┌───────────────┐    ┌───────────────┐    ┌──────────────┐
│  Client  │───▶│ Gateway │───▶│ Activity Svc  │───▶│  Kafka Topic  │───▶│   AI Service │
│ (React)  │    │ :8080   │    │    :8082      │    │activity-events│    │    :8083     │
└──────────┘    └─────────┘    └───────────────┘    └───────────────┘    └──────┬───────┘
                     │                                                          │
                     │          ┌───────────────┐                               ▼
                     └─────────▶│  User Service │                    ┌──────────────────┐
                                │    :8081      │                    │  Google Gemini    │
                                └───────────────┘                    │  AI/LLM API      │
                                                                     └──────────────────┘
```

### Authentication Flow

```
┌────────────┐         ┌────────────┐         ┌────────────┐         ┌────────────┐
│   React    │         │  Keycloak  │         │  Gateway   │         │   User     │
│  Frontend  │         │   (IAM)    │         │  (8080)    │         │  Service   │
└─────┬──────┘         └─────┬──────┘         └─────┬──────┘         └─────┬──────┘
      │   1. PKCE Auth       │                      │                      │
      │ ─────────────────▶   │                      │                      │
      │   2. Authorization   │                      │                      │
      │      Code            │                      │                      │
      │ ◀─────────────────   │                      │                      │
      │   3. Exchange Code   │                      │                      │
      │      for JWT Token   │                      │                      │
      │ ─────────────────▶   │                      │                      │
      │   4. Access Token    │                      │                      │
      │      + Refresh Token │                      │                      │
      │ ◀─────────────────   │                      │                      │
      │                      │                      │                      │
      │   5. API Request                            │                      │
      │      (Bearer Token)  ─────────────────────▶ │                      │
      │                      │  6. Validate JWT     │                      │
      │                      │     (JWK Set URI)    │                      │
      │                      │ ◀────────────────── ─│                      │
      │                      │                      │  7. Parse JWT claims │
      │                      │                      │     Extract user info│
      │                      │                      │  8. Check if user    │
      │                      │                      │     exists           │
      │                      │                      │ ─────────────────▶   │
      │                      │                      │  9. If new user,     │
      │                      │                      │     auto-register    │
      │                      │                      │ ─────────────────▶   │
      │                      │                      │  10. Inject X-User-ID│
      │                      │                      │      header          │
      │                      │                      │ ─────▶ downstream   │
      │  11. Response        │                      │                      │
      │ ◀─────────────────────────────────────────  │                      │
```

### Event-Driven Pipeline

```
┌──────────────────┐         ┌──────────────────┐         ┌──────────────────┐
│  Activity Service│         │   Apache Kafka   │         │    AI Service    │
│                  │         │                  │         │                  │
│  POST /activity  │         │  Topic:          │         │  Kafka Consumer  │
│       │          │         │  activity-events │         │       │          │
│       ▼          │         │                  │         │       ▼          │
│  Save to MongoDB │         │                  │         │  Deserialize     │
│       │          │  Send   │                  │  Poll   │  Activity JSON   │
│       ▼          │────────▶│  ┌────────────┐  │────────▶│       │          │
│  Kafka Producer  │         │  │  Message   │  │         │       ▼          │
│  (JSON Serializer│         │  │  (key=     │  │         │  Build Prompt    │
│   + userId key)  │         │  │   userId)  │  │         │       │          │
└──────────────────┘         │  └────────────┘  │         │       ▼          │
                             └──────────────────┘         │  Call Gemini API │
                                                          │       │          │
                                                          │       ▼          │
                                                          │  Parse AI JSON   │
                                                          │  Response        │
                                                          │       │          │
                                                          │       ▼          │
                                                          │  Save Recommen-  │
                                                          │  dation to       │
                                                          │  MongoDB         │
                                                          └──────────────────┘
```

---

## 🛠 Tech Stack

### Backend

| Technology | Version | Purpose |
|---|---|---|
| **Java** | 21 (LTS) | Language runtime |
| **Spring Boot** | 4.0.6 | Application framework |
| **Spring Cloud** | 2025.1.1 | Microservices infrastructure |
| **Spring Cloud Gateway** | WebFlux | API Gateway & routing |
| **Spring Cloud Config** | Native | Centralized configuration |
| **Netflix Eureka** | — | Service discovery & registry |
| **Spring Data JPA** | — | ORM for PostgreSQL |
| **Spring Data MongoDB** | — | ODM for MongoDB |
| **Spring Kafka** | — | Kafka producer/consumer |
| **Spring Security** | OAuth2 Resource Server | JWT-based security |
| **Keycloak** | — | Identity & access management |
| **PostgreSQL** | — | Relational database (User data) |
| **MongoDB** | — | Document database (Activities & AI Recommendations) |
| **Apache Kafka** | — | Event streaming platform |
| **Google Gemini API** | v1beta (gemini-1.5-flash) | AI/LLM for workout analysis |
| **Lombok** | — | Boilerplate reduction |
| **WebFlux / WebClient** | — | Non-blocking HTTP client |
| **Nimbus JOSE+JWT** | — | JWT parsing in gateway filter |
| **Maven** | Wrapper | Build tool |

### Frontend

| Technology | Version | Purpose |
|---|---|---|
| **React** | 19.2 | UI framework |
| **Vite** | 8.0 | Build tool & dev server |
| **Redux Toolkit** | 2.12 | Global state management |
| **React Router** | 7.17 | Client-side routing |
| **Axios** | 1.17 | HTTP client with interceptors |
| **Recharts** | 3.8 | Data visualization (Area, Pie, Bar charts) |
| **Lucide React** | 1.17 | Icon library |
| **MUI** | 9.0 | Material UI components |
| **react-oauth2-code-pkce** | 1.24 | OAuth2 PKCE authentication |
| **Emotion** | 11.14 | CSS-in-JS (MUI dependency) |

---

## 🧩 Services Overview

### 1. Config Server

| Property | Value |
|---|---|
| **Port** | `8888` |
| **Profile** | `native` |
| **Config Location** | `classpath:/config` |

Centralized configuration management using Spring Cloud Config Server with native file-based profiles. All microservice configurations are stored in `configserver/src/main/resources/config/`:

- `user-service.yaml` — PostgreSQL connection, JPA settings
- `activity-service.yaml` — MongoDB connection, Kafka producer config
- `ai-service.yaml` — MongoDB connection, Kafka consumer config, Gemini API credentials
- `gateway-service.yaml` — Eureka client, OAuth2 JWT settings, route definitions

---

### 2. Service Registry (Eureka)

| Property | Value |
|---|---|
| **Port** | `8761` |
| **Dashboard** | `http://localhost:8761` |
| **Self-Registration** | `false` |

Netflix Eureka Server providing service discovery. All microservices register themselves with Eureka, enabling load-balanced inter-service communication via `lb://SERVICE-NAME` URIs.

---

### 3. API Gateway

| Property | Value |
|---|---|
| **Port** | `8080` |
| **Framework** | Spring Cloud Gateway (WebFlux) |
| **Security** | OAuth2 Resource Server (JWT) |
| **CORS** | `http://localhost:5173` |

The gateway handles:

- **Route Definitions** — Paths mapped to Eureka-registered services via load balancer
- **JWT Validation** — Validates tokens against Keycloak's JWK Set endpoint
- **Automatic User Provisioning** — `KeyClockUserSyncFilter` extracts user claims (`email`, `sub`, `given_name`, `family_name`) from JWT and auto-registers new users via the User Service on first login
- **Header Injection** — Injects `X-User-ID` (Keycloak `sub` claim) into downstream requests for user identification
- **CORS Configuration** — Allows frontend origin with credentials support

**Gateway Routes:**

| Path Pattern | Target Service | Eureka ID |
|---|---|---|
| `/api/users/**` | User Service | `USER-SERVICE` |
| `/api/activities/**` | Activity Service | `ACTIVITY-SERVICE` |
| `/api/recommendations/**` | AI Service | `AI-SERVICE` |

---

### 4. User Service

| Property | Value |
|---|---|
| **Port** | `8081` |
| **Database** | PostgreSQL (`user-fitness`) |
| **ORM** | Spring Data JPA + Hibernate |

Manages user profiles with Keycloak identity mapping.

**User Entity (PostgreSQL — `users` table):**

| Column | Type | Constraints |
|---|---|---|
| `id` | `UUID` | Primary Key (auto-generated) |
| `key_clock_id` | `VARCHAR` | Unique (Keycloak `sub` claim) |
| `email` | `VARCHAR` | Unique |
| `password` | `VARCHAR` | Not Null |
| `firstname` | `VARCHAR` | — |
| `lastname` | `VARCHAR` | — |
| `role` | `ENUM` | `USER` / `ADMIN` (default: `USER`) |
| `created_at` | `TIMESTAMP` | Auto-generated |
| `updated_at` | `TIMESTAMP` | Auto-updated |

---

### 5. Activity Service

| Property | Value |
|---|---|
| **Port** | `8082` |
| **Database** | MongoDB (`aiactivityfitness`) |
| **Collection** | `activities` |
| **Kafka Topic** | `activity-events` (producer) |

Handles workout tracking with support for 9 activity types. Every new activity is persisted to MongoDB and published to Kafka for asynchronous AI processing.

**Supported Activity Types:**

| Type | Emoji | Description |
|---|---|---|
| `RUNNING` | 🏃‍♂️ | Running workouts |
| `WALKING` | 🚶 | Walking sessions |
| `CYCLING` | 🚴 | Cycling activities |
| `SWIMMING` | 🏊 | Swimming sessions |
| `WEIGHT_TRAINING` | 🏋️ | Weight training |
| `YOGA` | 🧘 | Yoga practice |
| `HIIT` | ⚡ | High-intensity interval training |
| `CARDIO` | 🫀 | Cardio exercises |
| `OTHER` | 🎯 | Custom activity types |

**Inter-Service Communication:** Uses `WebClient` to call User Service (`/api/users/{userId}/validate`) via Eureka service discovery to validate user existence before saving activities.

---

### 6. AI Service

| Property | Value |
|---|---|
| **Port** | `8083` |
| **Database** | MongoDB (`airecommendationfitness`) |
| **Collection** | `recommendation` |
| **Kafka Topic** | `activity-events` (consumer) |
| **Consumer Group** | `activity-prosessor-group` |
| **AI Provider** | Google Gemini API (`gemini-1.5-flash`) |

The AI Service operates as an **event-driven consumer**:

1. Listens to `activity-events` Kafka topic
2. Deserializes the activity JSON payload
3. Constructs a structured prompt for the Gemini API requesting analysis in a specific JSON schema
4. Sends the prompt to Google Gemini's `generateContent` endpoint
5. Parses the AI response into structured fields:
   - **Analysis** — Overall, pace, heart rate, and calories breakdown
   - **Improvements** — Areas for improvement with specific recommendations
   - **Suggestions** — Next workout suggestions with descriptions
   - **Safety** — Safety guidelines and precautions
6. Saves the structured `Recommendation` document to MongoDB
7. Falls back to default recommendations on AI API failure

---

### 7. Frontend Application

| Property | Value |
|---|---|
| **Port** | `5173` |
| **Build Tool** | Vite 8.0 |
| **Framework** | React 19.2 |
| **State Management** | Redux Toolkit |
| **Auth** | OAuth2 PKCE via Keycloak |

**Pages & Components:**

| Component | Route | Description |
|---|---|---|
| `Dashboard` | `/dashboard` | Overview with stats cards, area chart (calories trend), pie chart (activity distribution), and recent activities |
| `ActivityList` | `/activities` | Activity form for logging + full activity history list |
| `ActivityForm` | Embedded | Form with activity type selector (chip UI), duration, calories, heart rate, distance, intensity level |
| `ActivityDetails` | `/activities/:id` | Detailed view with stats + AI coach analysis (analysis, improvements, suggestions, safety guidelines). Includes polling mechanism for AI recommendations |
| `Profile` | `/profile` | User profile with avatar, stats (streak, milestones, league), weekly goals with progress bars, badge system |
| `Navbar` | Sidebar | Navigation with active state highlighting, user info card, and logout |

**Design System:**
- Dark-themed premium UI with CSS custom properties
- Glassmorphism effects (`backdrop-filter: blur`)
- Smooth fade-in animations and transitions
- Responsive design with mobile bottom navigation
- Gradient text effects and accent colors

---

## 📊 Data Models

### Activity Document (MongoDB)

```json
{
  "_id": "ObjectId",
  "userId": "keycloak-sub-uuid",
  "type": "RUNNING",
  "duration": 45,
  "caloriesBurned": 350,
  "startTime": "2026-06-09T10:00:00",
  "metrix": {
    "intensity": "Medium",
    "heartRate": "145",
    "distance": "5.2"
  },
  "createdAt": "2026-06-09T10:00:00",
  "updatedAt": "2026-06-09T10:00:00"
}
```

### Recommendation Document (MongoDB)

```json
{
  "_id": "ObjectId",
  "activityId": "activity-object-id",
  "userId": "keycloak-sub-uuid",
  "type": "RUNNING",
  "recommdation": "Overall: Great session with consistent pace...",
  "improvements": [
    "Pacing: Try to maintain a more even split between the first and second half",
    "Heart Rate: Consider incorporating Zone 2 training for better aerobic base"
  ],
  "suggestions": [
    "Tempo Run: A 30-minute tempo run at a slightly faster pace to improve lactate threshold",
    "Hill Repeats: 6x200m hill repeats to build strength and power"
  ],
  "safety": [
    "Stay hydrated before, during, and after runs",
    "Warm up for at least 5-10 minutes before intense effort"
  ],
  "createdAt": "2026-06-09T10:01:00"
}
```

### User Entity (PostgreSQL)

```json
{
  "id": "uuid-v4",
  "keycloakId": "keycloak-sub-uuid",
  "email": "user@example.com",
  "password": "hashed",
  "firstname": "John",
  "lastname": "Doe",
  "role": "USER",
  "createdAt": "2026-06-09T10:00:00",
  "updatedAt": "2026-06-09T10:00:00"
}
```

---

## 📡 API Documentation

### User Service (`/api/users`)

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `POST` | `/api/users/register` | Register a new user | Gateway internal |
| `GET` | `/api/users/{userId}` | Get user profile by database ID | Bearer Token |
| `GET` | `/api/users/{userId}/validate` | Validate if user exists (returns `Boolean`) | Internal |
| `GET` | `/api/users/keycloak/{keycloakId}` | Get user profile by Keycloak ID | Bearer Token |

<details>
<summary><strong>POST /api/users/register — Request Body</strong></summary>

```json
{
  "email": "john@example.com",
  "password": "password123",
  "firstname": "John",
  "lastname": "Doe",
  "keycloakId": "keycloak-sub-uuid"
}
```
</details>

<details>
<summary><strong>GET /api/users/keycloak/{keycloakId} — Response</strong></summary>

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "keycloakId": "keycloak-sub-uuid",
  "email": "john@example.com",
  "firstname": "John",
  "lastname": "Doe",
  "createdAt": "2026-06-09T10:00:00",
  "updatedAt": "2026-06-09T10:00:00"
}
```
</details>

---

### Activity Service (`/api/activities`)

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `POST` | `/api/activities` | Log a new activity | Bearer Token + `X-User-ID` |
| `GET` | `/api/activities` | Get all activities for current user | Bearer Token + `X-User-ID` |
| `GET` | `/api/activities/{id}` | Get activity by ID | Bearer Token |

<details>
<summary><strong>POST /api/activities — Request Body</strong></summary>

```json
{
  "type": "RUNNING",
  "duration": 45,
  "caloriesBurned": 350,
  "startTime": "2026-06-09T10:00:00",
  "additionalMatrix": {
    "intensity": "High",
    "heartRate": "155",
    "distance": "5.5"
  }
}
```
</details>

<details>
<summary><strong>POST /api/activities — Response</strong></summary>

```json
{
  "id": "6840abc123def456",
  "userId": "keycloak-sub-uuid",
  "type": "RUNNING",
  "duration": 45,
  "caloriesBurned": 350,
  "startTime": "2026-06-09T10:00:00",
  "additionalMatrix": {
    "intensity": "High",
    "heartRate": "155",
    "distance": "5.5"
  },
  "createdAt": "2026-06-09T10:00:05",
  "updatedAt": "2026-06-09T10:00:05"
}
```
</details>

---

### AI / Recommendation Service (`/api/recommendations`)

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/api/recommendations/user/{userId}` | Get all recommendations for a user | Bearer Token |
| `GET` | `/api/recommendations/activity/{activityId}` | Get recommendation for specific activity | Bearer Token |

<details>
<summary><strong>GET /api/recommendations/activity/{activityId} — Response</strong></summary>

```json
{
  "id": "6840def456abc789",
  "activityId": "6840abc123def456",
  "userId": "keycloak-sub-uuid",
  "type": "RUNNING",
  "recommdation": "Overall: Excellent 45-minute running session...\n\nPace: Consistent pacing throughout...\n\nHeart Rate: Averaging 155 bpm indicates...\n\nCalories Burned: 350 calories is impressive...",
  "improvements": [
    "Pacing: Aim for negative splits to build endurance",
    "Recovery: Incorporate cooldown walks post-run",
    "Cadence: Try to maintain 170-180 steps per minute"
  ],
  "suggestions": [
    "Interval Training: 8x400m repeats at 5K pace with 200m jog recovery",
    "Long Run: Extend to 60 minutes at conversational pace for aerobic base",
    "Cross Training: Add a 30-minute cycling session for active recovery"
  ],
  "safety": [
    "Ensure proper hydration — drink water before and after the run",
    "Listen to your body — if you feel sharp pain, stop immediately",
    "Wear reflective gear if running in low-light conditions",
    "Gradually increase weekly mileage by no more than 10%"
  ],
  "createdAt": "2026-06-09T10:01:30"
}
```
</details>

---

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed:

| Tool | Version | Download |
|---|---|---|
| **Java JDK** | 21+ | [Eclipse Adoptium](https://adoptium.net/) |
| **Node.js** | 18+ | [nodejs.org](https://nodejs.org/) |
| **Docker & Docker Compose** | Latest | [docker.com](https://www.docker.com/) |
| **Git** | Latest | [git-scm.com](https://git-scm.com/) |

### Infrastructure Setup

Start the required infrastructure services using Docker:

```bash
# PostgreSQL
docker run -d \
  --name fitness-postgres \
  -e POSTGRES_DB=user-fitness \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=root \
  -p 5432:5432 \
  postgres:16

# MongoDB
docker run -d \
  --name fitness-mongo \
  -p 27017:27017 \
  mongo:7

# Apache Kafka (with Zookeeper)
docker run -d \
  --name fitness-zookeeper \
  -p 2181:2181 \
  confluentinc/cp-zookeeper:7.5.0 \
  bash -c "ZOOKEEPER_CLIENT_PORT=2181 /etc/confluent/docker/run"

docker run -d \
  --name fitness-kafka \
  -p 9092:9092 \
  --link fitness-zookeeper \
  -e KAFKA_BROKER_ID=1 \
  -e KAFKA_ZOOKEEPER_CONNECT=fitness-zookeeper:2181 \
  -e KAFKA_ADVERTISED_LISTENERS=PLAINTEXT://localhost:9092 \
  -e KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR=1 \
  confluentinc/cp-kafka:7.5.0

# Keycloak
docker run -d \
  --name fitness-keycloak \
  -p 8181:8080 \
  -e KC_BOOTSTRAP_ADMIN_USERNAME=admin \
  -e KC_BOOTSTRAP_ADMIN_PASSWORD=admin \
  quay.io/keycloak/keycloak:latest start-dev
```

### Keycloak Configuration

1. Access Keycloak Admin Console at `http://localhost:8181`
2. Login with `admin` / `admin`
3. Create a new realm: **`fitness-app`**
4. Create a new client:
   - **Client ID:** `oauth2-pkce-client`
   - **Client Authentication:** OFF (public client)
   - **Standard Flow Enabled:** ON
   - **Valid Redirect URIs:** `http://localhost:5173/*`
   - **Valid Post Logout Redirect URIs:** `http://localhost:5173/*`
   - **Web Origins:** `http://localhost:5173`
5. Create a test user with email, first name, and last name

### Running the Backend

> ⚠️ **Important:** Start services in this exact order to respect dependency chain.

```bash
# 1. Set environment variables for Gemini AI
export GEMINI_URL="https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent"
export GEMINI_KEY="your-google-gemini-api-key"

# 2. Start Config Server (must be first — other services pull config from here)
cd configserver && ./mvnw spring-boot:run &

# Wait for Config Server to start (check http://localhost:8888/actuator/health)
sleep 15

# 3. Start Eureka Server (must be second — other services register here)
cd eureka && ./mvnw spring-boot:run &

# Wait for Eureka to start (check http://localhost:8761)
sleep 15

# 4. Start business services (can be started in parallel)
cd userservice && ./mvnw spring-boot:run &
cd activityservice && ./mvnw spring-boot:run &
cd aiservice && ./mvnw spring-boot:run &

# Wait for services to register with Eureka
sleep 20

# 5. Start API Gateway (start last — needs Eureka service registry populated)
cd gateway && ./mvnw spring-boot:run &
```

### Running the Frontend

```bash
cd fitness-frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Access the application at **`http://localhost:5173`**

---

## 🔐 Environment Variables

| Variable | Service | Description | Example |
|---|---|---|---|
| `GEMINI_URL` | AI Service | Google Gemini API endpoint | `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent` |
| `GEMINI_KEY` | AI Service | Google Gemini API key | `AIza...` |

> **Note:** Database credentials are configured in the Config Server YAML files. For production, use environment variables or a secrets manager (e.g., Vault, AWS Secrets Manager).

---

## 📁 Project Structure

```
fitness-microservices/
│
├── configserver/                          # Spring Cloud Config Server
│   └── src/main/resources/
│       ├── application.yaml               # Config server settings (port 8888, native profile)
│       └── config/
│           ├── user-service.yaml          # User service config (PostgreSQL, JPA)
│           ├── activity-service.yaml      # Activity service config (MongoDB, Kafka producer)
│           ├── ai-service.yaml            # AI service config (MongoDB, Kafka consumer, Gemini)
│           └── gateway-service.yaml       # Gateway config (routes, OAuth2, CORS)
│
├── eureka/                                # Netflix Eureka Service Registry
│   └── src/main/java/.../
│       └── EurekaApplication.java         # @EnableEurekaServer
│
├── gateway/                               # Spring Cloud Gateway (WebFlux)
│   └── src/main/java/.../
│       ├── GatewayApplication.java        # Main application
│       ├── SecurityConfig.java            # OAuth2 resource server + CORS config
│       ├── KeyClockUserSyncFilter.java    # WebFilter for auto user provisioning
│       ├── RegisterRequest.java           # DTO for user registration
│       ├── UserResponse.java              # DTO for user response
│       └── user/
│           ├── UserService.java           # Reactive WebClient calls to User Service
│           └── WebClientConfig.java       # WebClient bean with Eureka load balancer
│
├── userservice/                           # User Management Service
│   └── src/main/java/.../
│       ├── UserserviceApplication.java    # Main application
│       ├── contoller/
│       │   └── UserController.java        # REST endpoints (/api/users)
│       ├── dto/
│       │   ├── RegisterRequest.java       # Registration DTO with validation
│       │   └── UserResponse.java          # Response DTO (excludes password)
│       ├── models/
│       │   ├── User.java                  # JPA entity (@Entity, UUID strategy)
│       │   └── UserRole.java              # Enum: USER, ADMIN
│       ├── repository/
│       │   └── UserRepository.java        # JPA repository with custom queries
│       └── services/
│           └── UserService.java           # Business logic + Keycloak ID sync
│
├── activityservice/                       # Activity Tracking Service
│   └── src/main/java/.../
│       ├── ActivityserviceApplication.java # Main application
│       ├── config/
│       │   ├── MongoConfig.java           # MongoDB auditing configuration
│       │   └── WebClientConfig.java       # WebClient for User Service calls
│       ├── controller/
│       │   └── ActivityController.java    # REST endpoints (/api/activities)
│       ├── dto/
│       │   ├── ActivityRequest.java       # Activity creation DTO
│       │   └── ActivityResponse.java      # Activity response DTO
│       ├── model/
│       │   ├── Activity.java             # MongoDB document (@Document)
│       │   └── ActivityType.java         # Enum: 9 activity types
│       ├── repository/
│       │   └── ActivityRepository.java   # MongoDB repository
│       └── service/
│           ├── ActivityService.java      # Business logic + Kafka publishing
│           └── UserValidationService.java # Inter-service user validation
│
├── aiservice/                             # AI Recommendation Service
│   └── src/main/java/.../
│       ├── AiserviceApplication.java      # Main application
│       ├── config/
│       │   ├── MongoConfig.java           # MongoDB auditing configuration
│       │   └── WebClientConfig.java       # WebClient configuration
│       ├── controller/
│       │   └── RecommendationController.java # REST endpoints (/api/recommendations)
│       ├── model/
│       │   ├── Activity.java             # Activity model (Kafka deserialization)
│       │   ├── ActivityType.java         # Activity type enum
│       │   └── Recommendation.java       # MongoDB document for AI recommendations
│       ├── repository/
│       │   └── RecommendationRepository.java # MongoDB repository
│       └── service/
│           ├── ActivityAiService.java    # Prompt engineering + response parsing
│           ├── ActivityMessageListener.java # Kafka consumer (@KafkaListener)
│           ├── GeminiService.java        # Google Gemini API integration
│           └── RecommendationService.java # Recommendation query service
│
└── fitness-frontend/                      # React Frontend Application
    ├── index.html                         # SPA entry point
    ├── package.json                       # Dependencies & scripts
    ├── vite.config.js                     # Vite configuration
    └── src/
        ├── main.jsx                       # Root render (AuthProvider + Redux Provider)
        ├── App.jsx                        # App routes, auth flow, layout
        ├── App.css                        # Component-specific styles
        ├── index.css                      # Global styles & design tokens
        ├── authConfig.js                  # Keycloak OAuth2 PKCE configuration
        ├── services/
        │   └── api.js                     # Axios instances + interceptors
        ├── store/
        │   ├── store.js                   # Redux store configuration
        │   └── authSlice.js               # Auth state (token, user, userId)
        └── components/
            ├── Navbar.jsx                 # Sidebar navigation
            ├── Dashboard.jsx              # Stats, charts, recent activities
            ├── ActivityList.jsx           # Activity history + form
            ├── ActivityForm.jsx           # Log new workout form
            ├── ActivityDetails.jsx        # Activity detail + AI insights
            └── Profile.jsx               # User profile, goals, badges
```

---

## ✨ Features

### 🔑 Authentication & Authorization
- OAuth2/OIDC authentication via **Keycloak** using the PKCE (Proof Key for Code Exchange) flow
- JWT-based API security at the gateway level
- Automatic user provisioning on first login (zero-friction onboarding)
- Keycloak ID synchronization for existing users
- Secure token refresh handling with auto re-login on token expiry

### 📊 Dashboard & Analytics
- Real-time fitness statistics — total workouts, calories burned, active minutes
- Interactive **Area Charts** visualizing calorie trends over recent sessions
- **Pie Charts** showing activity type distribution
- Recent activity feed with quick navigation

### 🏋️ Activity Tracking
- Support for **9 activity types** with a modern chip-based type selector
- Tracks duration, calories burned, heart rate, distance, and intensity level
- Custom additional metrics via flexible key-value mapping
- Activities sorted by newest-first with timestamp display

### 🤖 AI-Powered Insights (Google Gemini)
- **Automatic analysis** triggered via Kafka event pipeline (no manual request needed)
- Structured AI responses with 4 insight categories:
  - 📝 **Performance Analysis** — Overall, pace, heart rate, and calorie breakdown
  - ⚡ **Improvement Areas** — Specific, actionable improvement recommendations
  - 💡 **Workout Suggestions** — Next-session recommendations with descriptions
  - 🛡️ **Safety Guidelines** — Personalized safety precautions
- Frontend **polling mechanism** with retry logic for async AI responses
- Graceful fallback to default recommendations on API failure

### 👤 User Profile & Gamification
- User profile with Keycloak-synced data
- Streak tracking, milestones, and league system (UI scaffolding)
- Weekly goal progress bars (calories + workout count)
- Badge/achievement system with locked/unlocked states

### 🎨 Premium UI/UX
- Dark-themed design with CSS custom properties design system
- Glassmorphism effects with `backdrop-filter: blur`
- Smooth fade-in animations and micro-interactions
- Fully responsive layout with mobile bottom navigation
- Gradient text effects and accent color palette
- Skeleton loading states for better perceived performance

### 🏗 Microservices Patterns
- **Service Discovery** — Eureka-based dynamic registration and lookup
- **Centralized Config** — Single source of truth for all service configurations
- **API Gateway** — Unified entry point with routing, security, and header injection
- **Event-Driven Architecture** — Kafka-based async processing for AI recommendations
- **Polyglot Persistence** — PostgreSQL for structured user data, MongoDB for flexible activity/recommendation data
- **Inter-Service Communication** — WebClient-based sync calls with Eureka load balancing

---

## 🔒 Security

| Layer | Mechanism | Details |
|---|---|---|
| **Authentication** | OAuth2 PKCE | Keycloak-issued JWTs, public client (no client secret) |
| **API Security** | OAuth2 Resource Server | Gateway validates JWT via Keycloak's JWK Set endpoint |
| **CORS** | Allowlist | Only `http://localhost:5173` allowed with credentials |
| **User Identification** | `X-User-ID` Header | Injected by gateway after JWT validation |
| **Data Isolation** | User-scoped queries | All data queries scoped by `userId` / `keycloakId` |
| **Password Security** | Response DTO filtering | `UserResponse` DTO excludes password field |
| **Token Management** | Refresh tokens | Auto-refresh with `offline_access` scope |

---

## 🗺 Service Port Map

| Service | Port | Protocol |
|---|---|---|
| Config Server | `8888` | HTTP |
| Eureka Dashboard | `8761` | HTTP |
| API Gateway | `8080` | HTTP |
| User Service | `8081` | HTTP |
| Activity Service | `8082` | HTTP |
| AI Service | `8083` | HTTP |
| Frontend (Vite) | `5173` | HTTP |
| Keycloak | `8181` | HTTP |
| PostgreSQL | `5432` | TCP |
| MongoDB | `27017` | TCP |
| Kafka | `9092` | TCP |
| Zookeeper | `2181` | TCP |

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'feat: add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Development Guidelines

- Follow existing code patterns and naming conventions
- Add appropriate logging with `@Slf4j`
- Use Lombok annotations consistently (`@Data`, `@Builder`, `@RequiredArgsConstructor`)
- Write DTOs for API boundaries (never expose entities directly)
- Use `WebClient` for inter-service communication (not `RestTemplate`)

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<p align="center">
  <strong>Built with ❤️ using Spring Boot, React, Kafka, and Google Gemini AI</strong>
</p>

<p align="center">
  <sub>If you found this project helpful, consider giving it a ⭐ star!</sub>
</p>
