# 🚀 REST API Documentation & Frontend Integration Guide

> **Project:** Multi-Tenant Project & Subscription Management System  
> **Base URL:** `http://localhost:5000/api/v1` (or your configured backend port)  
> **Protocol:** RESTful over HTTP/HTTPS  
> **Data Format:** JSON (`application/json`)

---

## 📑 Table of Contents
1. [Global Configuration & Headers](#-global-configuration--headers)
2. [Standard Response Structures](#-standard-response-structures)
3. [Global Enums & Data Types](#-global-enums--data-types)
4. [Role-Based Access Control (RBAC) Matrix](#-role-based-access-control-rbac-matrix)
5. [Query Parameters, Search, Filter & Pagination](#-query-parameters-search-filter--pagination)
6. [API Endpoints Reference](#-api-endpoints-reference)
   - [1. Authentication Module (`/auth`)](#1-authentication-module-auth)
   - [2. User Management Module (`/users`)](#2-user-management-module-users)
   - [3. Subscription Plan Module (`/subscription-plans`)](#3-subscription-plan-module-subscription-plans)
   - [4. Project Management Module (`/projects`)](#4-project-management-module-projects)
7. [Frontend Integration Workflow & User Journeys](#-frontend-integration-workflow--user-journeys)

---

## 🌐 Global Configuration & Headers

### Headers Overview

| Header Key | Format / Example | When Required | Description |
| :--- | :--- | :--- | :--- |
| `Content-Type` | `application/json` | All `POST`, `PATCH`, `PUT` requests | Standard payload format |
| `Authorization` | `Bearer <access_token>` | All protected endpoints | JWT access token obtained via Login/Signup |
| `resettoken` | `<crypto_hex_token>` | `POST /auth/reset-password` | Obtained after successful email OTP verification for forgot password |

---

## 📦 Standard Response Structures

All backend responses follow a unified envelope pattern.

### 1. Success Response (Single Item or Action)
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Operation completed successfully",
  "data": {
    "_id": "6745f1b1c25a1b001ef0a123",
    "name": "Acme Corp",
    "createdAt": "2026-11-27T10:00:00.000Z"
  }
}
```

### 2. Success Response with Pagination (List Queries)
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Projects retrieved successfully",
  "meta": {
    "total": 45,
    "page": 1,
    "limit": 10,
    "totalPage": 5
  },
  "data": [
    {
      "_id": "6745f1b1c25a1b001ef0a123",
      "title": "Mobile App Redesign",
      "status": "in_progress",
      "progress": 40
    }
  ]
}
```

### 3. Error Response (Business / Operational / Auth Error)
```json
{
  "success": false,
  "message": "Your subscription plan does not allow progress updates. Please upgrade your plan!",
  "errorMessages": [
    {
      "path": "",
      "message": "Your subscription plan does not allow progress updates. Please upgrade your plan!"
    }
  ]
}
```

### 4. Validation Error Response (Zod Schema Validation Failure)
```json
{
  "success": false,
  "message": "Email is required",
  "errorMessages": [
    {
      "path": "email",
      "message": "Email is required"
    },
    {
      "path": "password",
      "message": "Password must be at least 6 characters"
    }
  ]
}
```

---

## 🔠 Global Enums & Data Types

Frontend developers should declare TypeScript types or enum objects matching these exact values.

### 1. `USER_ROLES`
User account permission tier.
```typescript
export enum USER_ROLES {
  SUPER_ADMIN = "super_admin",
  ADMIN = "admin",
  TENANT = "tenant",
  USER = "user",
}
```
- `"super_admin"`: Platform owner, manages all subscription plans, can view all projects & assign plans to tenants.
- `"admin"`: Platform staff / administrative manager.
- `"tenant"`: Organization / Company owner who subscribes to a plan, creates projects, and invites team members.
- `"user"`: Regular team member invited under a specific tenant. Only sees projects assigned to them.

### 2. `GENDER`
```typescript
export enum GENDER {
  MALE = "male",
  FEMALE = "female",
  OTHER = "other",
}
```

### 3. `STATUS` (User Account Status)
```typescript
export enum STATUS {
  ACTIVE = "active",
  INACTIVE = "inactive",
}
```

### 4. `PROJECT_STATUS`
Lifecycle state of a project.
```typescript
export enum PROJECT_STATUS {
  PLANNING = "planning",
  IN_PROGRESS = "in_progress",
  COMPLETED = "completed",
  ON_HOLD = "on_hold",
}
```

### 5. `SUBSCRIPTION_STATUS`
Tenant subscription state.
```typescript
export enum SUBSCRIPTION_STATUS {
  ACTIVE = "active",
  INACTIVE = "inactive",
  EXPIRED = "expired",
}
```

### 6. `PLAN_DURATION`
Subscription billing cycle.
```typescript
export enum PLAN_DURATION {
  MONTHLY = "monthly",
  YEARLY = "yearly",
}
```

---

## 🔐 Role-Based Access Control (RBAC) Matrix

Legend:
- ✅ **ALLOWED**
- ❌ **FORBIDDEN (403 or 401)**
- 🌐 **PUBLIC (No Auth)**

| Endpoint | Method | Public | `super_admin` | `admin` | `tenant` | `user` | Scope / Restriction |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **AUTH MODULE** | | | | | | | |
| `/auth/signup` | POST | ✅ | ✅ | ✅ | ✅ | ✅ | Creates unverified tenant account, sends 6-digit OTP |
| `/auth/login` | POST | ✅ | ✅ | ✅ | ✅ | ✅ | Requires active verified account |
| `/auth/verify-email` | POST | ✅ | ✅ | ✅ | ✅ | ✅ | Validates 6-digit OTP for signup or password reset |
| `/auth/resend-otp` | POST | ✅ | ✅ | ✅ | ✅ | ✅ | Resends 6-digit email OTP |
| `/auth/forget-password` | POST | ✅ | ✅ | ✅ | ✅ | ✅ | Generates reset OTP sent to email |
| `/auth/reset-password` | POST | ✅ | ✅ | ✅ | ✅ | ✅ | Requires `resettoken` header |
| `/auth/change-password` | POST | ❌ | ✅ | ✅ | ✅ | ✅ | Logged-in user updates own password |
| `/auth/refresh-token` | POST | ✅ | ✅ | ✅ | ✅ | ✅ | Issues new access token from refresh token |
| `/auth/delete-account` | DELETE | ❌ | ✅ | ✅ | ✅ | ✅ | Soft deletes logged-in user account |
| **USER MODULE** | | | | | | | |
| `/users/profile` | GET | ❌ | ✅ | ✅ | ✅ | ✅ | Fetches own profile + active plan info |
| `/users/profile` | PATCH | ❌ | ✅ | ✅ | ✅ | ✅ | Updates own name / gender |
| `/users/profile` | DELETE | ❌ | ✅ | ✅ | ✅ | ✅ | Soft deletes profile |
| `/users` | GET | ❌ | ✅ | ✅ | ✅ | ❌ | SuperAdmin sees all; Tenant sees own team members |
| `/users` | POST | ✅ | ✅ | ✅ | ✅ | ✅ | Same as `/auth/signup` |
| `/users/create-member` | POST | ❌ | ❌ | ❌ | ✅ | ❌ | Tenant adds member (checks plan `maxUsers` quota) |
| `/users/status/:id` | PATCH | ❌ | ✅ | ❌ | ✅ | ❌ | Tenant updates only members of own organization |
| `/users/:id/subscription` | PATCH | ❌ | ✅ | ❌ | ❌ | ❌ | Super Admin assigns plan & status to tenant |
| `/users/:id` | GET | ❌ | ✅ | ❌ | ✅ | ❌ | Tenant gets member by ID within own organization |
| `/users/:id` | PATCH | ❌ | ✅ | ❌ | ✅ | ❌ | Tenant updates member within own organization |
| `/users/:id` | DELETE | ❌ | ✅ | ❌ | ✅ | ❌ | Tenant deletes member within own organization |
| **SUBSCRIPTION PLANS** | | | | | | | |
| `/subscription-plans` | GET | ✅ | ✅ | ✅ | ✅ | ✅ | List all active plans with features & pricing |
| `/subscription-plans/:id` | GET | ✅ | ✅ | ✅ | ✅ | ✅ | Get single plan details |
| `/subscription-plans` | POST | ❌ | ✅ | ❌ | ❌ | ❌ | Create new subscription plan |
| `/subscription-plans/:id` | PATCH | ❌ | ✅ | ❌ | ❌ | ❌ | Update plan attributes/features |
| `/subscription-plans/:id` | DELETE | ❌ | ✅ | ❌ | ❌ | ❌ | Soft deletes subscription plan |
| `/subscription-plans/:id/toggle-feature` | PATCH | ❌ | ✅ | ❌ | ❌ | ❌ | Toggle `canUpdateProgress`, `isActive`, `maxUsers`, `maxProjects` |
| `/subscription-plans/purchase` | POST | ❌ | ❌ | ❌ | ✅ | ❌ | Tenant purchases/assigns plan to organization |
| `/subscription-plans/my-plan` | GET | ❌ | ❌ | ❌ | ✅ | ✅ | Returns current plan + live usage vs limits |
| **PROJECT MODULE** | | | | | | | |
| `/projects` | POST | ❌ | ❌ | ❌ | ✅ | ❌ | Tenant creates project (checks plan `maxProjects` quota) |
| `/projects` | GET | ❌ | ✅ | ❌ | ✅ | ✅ | SuperAdmin: all; Tenant: org; User: assigned only |
| `/projects/:id` | GET | ❌ | ✅ | ❌ | ✅ | ✅ | Tenant: must own; User: must be assigned |
| `/projects/:id` | PATCH | ❌ | ❌ | ❌ | ✅ | ❌ | Tenant edits project title, description, assigned members |
| `/projects/:id/progress` | PATCH | ❌ | ❌ | ❌ | ✅ | ✅ | User or Tenant updates progress (if plan allows) |
| `/projects/:id` | DELETE | ❌ | ❌ | ❌ | ✅ | ❌ | Tenant deletes project |

---

## 🔍 Query Parameters, Search, Filter & Pagination

All list endpoints (`GET /users`, `GET /subscription-plans`, `GET /projects`) use an integrated QueryBuilder that supports:

### 1. Pagination Parameters
| Parameter | Type | Default | Description |
| :--- | :---: | :---: | :--- |
| `page` | `number` | `1` | Current page number (1-indexed) |
| `limit` | `number` | `10` | Number of items per page |

### 2. Search Parameter
| Parameter | Type | Description |
| :--- | :---: | :--- |
| `searchTerm` | `string` | Regex case-insensitive search across searchable fields |

**Searchable Fields by Endpoint:**
- **`/users`**: searches `name`, `email`
- **`/projects`**: searches `title`, `description`
- **`/subscription-plans`**: searches `name`, `description`

### 3. Sorting Parameter
| Parameter | Type | Default | Description |
| :--- | :---: | :---: | :--- |
| `sort` | `string` | `-createdAt` | Comma-separated fields. Use `-` for descending (e.g. `sort=-createdAt` or `sort=price,-createdAt`) |

### 4. Field Selection Parameter
| Parameter | Type | Default | Description |
| :--- | :---: | :---: | :--- |
| `fields` | `string` | `-__v` | Comma-separated fields to include or exclude (e.g. `fields=title,status,progress`) |

### 5. Filtering Parameters (Exact Match on Model Fields)
Pass model properties directly in the query string:
- Filter projects by status: `GET /projects?status=in_progress`
- Filter users by status: `GET /users?status=active`
- Filter plans by duration: `GET /subscription-plans?duration=monthly`
- Super Admin filter projects by tenant: `GET /projects?tenantId=6745f1b1c25a1b001ef0a123`

### Complete Query URL Example:
```http
GET /api/v1/projects?searchTerm=CRM&status=in_progress&page=1&limit=10&sort=-createdAt&fields=title,status,progress,assignedUsers
```

---

## 📡 API Endpoints Reference

---

### 1. Authentication Module (`/auth`)

#### 1.1 Sign Up
- **URL:** `/auth/signup`
- **Method:** `POST`
- **Access:** Public
- **Description:** Registers a new tenant account. Sends a 6-digit OTP to the registered email address. Account remains `verified: false` until OTP verification.

**Request Body:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "Password123!",
  "confirmPassword": "Password123!",
  "role": "tenant",
  "gender": "female"
}
```
*Note: `role` defaults to `"tenant"` if omitted. `confirmPassword` and `gender` are optional.*

**Success Response (201 Created):**
```json
{
  "success": true,
  "statusCode": 201,
  "message": "Your account has been successfully created. Please verify your email with the OTP sent to your inbox.",
  "data": {
    "message": "Your account has been successfully created. Please verify your email with the OTP sent to your inbox.",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "_id": "67450a1b2c3d4e0011223344",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "role": "tenant",
      "gender": "female",
      "verified": false,
      "status": "active",
      "createdAt": "2026-11-27T14:00:00.000Z",
      "updatedAt": "2026-11-27T14:00:00.000Z"
    }
  }
}
```

**Common Error Responses:**
- `400 Bad Request`: Validation failure or missing field.
- `409 Conflict`: `"This email is already registered!"` (if existing account is verified).

---

#### 1.2 Verify Email OTP
- **URL:** `/auth/verify-email`
- **Method:** `POST`
- **Access:** Public
- **Description:** 
  - **Case A (Signup verification):** Activates account, sets `verified: true`, returns auth tokens.
  - **Case B (Forgot password verification):** Returns a secure reset token string to pass in headers when resetting password.

**Request Body:**
```json
{
  "email": "jane@example.com",
  "oneTimeCode": 458921
}
```

**Success Response - Case A (Signup Verification - 200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Email verified successfully.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "_id": "67450a1b2c3d4e0011223344",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "role": "tenant",
      "verified": true,
      "status": "active"
    }
  }
}
```

**Success Response - Case B (Forgot Password Verification - 200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Verification successful. Please securely use this token to reset your password.",
  "data": "a3f5b9c1d0e4f2a7b8c9d0e1f2a3b4c5d6e7f8a9"
}
```
*Frontend note for Case B: Store the string token from `data` and pass it in the `resettoken` header for `POST /auth/reset-password`.*

**Common Error Responses:**
- `400 Bad Request`: `"Invalid OTP code!"` or `"OTP code has expired. Please request a new one."`
- `400 Bad Request`: `"User doesn't exist!"`

---

#### 1.3 Resend Verification OTP
- **URL:** `/auth/resend-otp`
- **Method:** `POST`
- **Access:** Public

**Request Body:**
```json
{
  "email": "jane@example.com"
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "A new OTP verification code has been sent to your email.",
  "data": {
    "message": "A new OTP verification code has been sent to your email."
  }
}
```

---

#### 1.4 User Login
- **URL:** `/auth/login`
- **Method:** `POST`
- **Access:** Public

**Request Body:**
```json
{
  "email": "jane@example.com",
  "password": "Password123!"
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "User login successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "data": {
      "_id": "67450a1b2c3d4e0011223344",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "role": "tenant",
      "status": "active",
      "verified": true,
      "subscriptionPlanId": "6745088f11aa223344556677",
      "subscriptionStatus": "active"
    }
  }
}
```

**Common Error Responses:**
- `400 Bad Request`: `"User doesn't exist!"`
- `400 Bad Request`: `"Please verify your account before logging in."`
- `400 Bad Request`: `"Password is incorrect!"`
- `403 Forbidden`: `"Your account has been deactivated. Please contact support."`

---

#### 1.5 Forgot Password
- **URL:** `/auth/forget-password`
- **Method:** `POST`
- **Access:** Public
- **Description:** Sends a 6-digit OTP code to the given email address.

**Request Body:**
```json
{
  "email": "jane@example.com"
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "A password reset OTP has been sent to your email.",
  "data": {
    "message": "A password reset OTP has been sent to your email."
  }
}
```

---

#### 1.6 Reset Password
- **URL:** `/auth/reset-password`
- **Method:** `POST`
- **Access:** Public (Requires `resettoken` header)
- **Headers:** `resettoken: <token_from_verify_email>`

**Request Body:**
```json
{
  "newPassword": "NewStrongPassword123!",
  "confirmPassword": "NewStrongPassword123!"
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Password reset successfully.",
  "data": {
    "message": "Password reset successfully."
  }
}
```

**Common Error Responses:**
- `401 Unauthorized`: `"Reset token is required!"` or `"You are not authorized!"`
- `400 Bad Request`: `"New password and confirm password do not match!"`
- `400 Bad Request`: `"Reset token expired. Please initiate 'Forgot Password' again."`

---

#### 1.7 Change Password
- **URL:** `/auth/change-password`
- **Method:** `POST`
- **Access:** Logged-in User (`super_admin`, `admin`, `tenant`, `user`)
- **Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "currentPassword": "Password123!",
  "newPassword": "NewPassword456!",
  "confirmPassword": "NewPassword456!"
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Password changed successfully"
}
```

**Common Error Responses:**
- `400 Bad Request`: `"Current password is incorrect!"`
- `400 Bad Request`: `"New password must be different from current password!"`
- `400 Bad Request`: `"New password and confirm password do not match!"`

---

#### 1.8 Refresh Access Token
- **URL:** `/auth/refresh-token`
- **Method:** `POST`
- **Access:** Public

**Request Body:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Generate Access Token successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

#### 1.9 Delete My Account
- **URL:** `/auth/delete-account`
- **Method:** `DELETE`
- **Access:** Logged-in User
- **Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "password": "Password123!"
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Account deleted successfully"
}
```

---

### 2. User Management Module (`/users`)

#### 2.1 Get My Profile
- **URL:** `/users/profile`
- **Method:** `GET`
- **Access:** Logged-in User (`super_admin`, `admin`, `tenant`, `user`)
- **Headers:** `Authorization: Bearer <token>`

**Success Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Profile data is retrieved successfully",
  "data": {
    "_id": "67450a1b2c3d4e0011223344",
    "name": "Jane Doe",
    "role": "tenant",
    "email": "jane@example.com",
    "gender": "female",
    "verified": true,
    "status": "active",
    "subscriptionPlanId": {
      "_id": "6745088f11aa223344556677",
      "name": "Professional",
      "price": 29,
      "duration": "monthly",
      "features": {
        "maxUsers": 15,
        "maxProjects": 20,
        "canUpdateProgress": true
      }
    },
    "subscriptionStatus": "active",
    "activePlan": {
      "_id": "6745088f11aa223344556677",
      "name": "Professional"
    }
  }
}
```

---

#### 2.2 Update My Profile
- **URL:** `/users/profile`
- **Method:** `PATCH`
- **Access:** Logged-in User
- **Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "name": "Jane Smith",
  "gender": "female"
}
```
*Note: `role` and `password` fields are stripped/ignored for security.*

**Success Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Profile updated successfully",
  "data": {
    "_id": "67450a1b2c3d4e0011223344",
    "name": "Jane Smith",
    "gender": "female"
  }
}
```

---

#### 2.3 Delete My Profile
- **URL:** `/users/profile`
- **Method:** `DELETE`
- **Access:** Logged-in User
- **Headers:** `Authorization: Bearer <token>`

**Request Body (Optional password verification):**
```json
{
  "password": "Password123!"
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Profile deleted successfully"
}
```

---

#### 2.4 Get Users List
- **URL:** `/users`
- **Method:** `GET`
- **Access:** `super_admin`, `admin`, `tenant`
- **Headers:** `Authorization: Bearer <token>`
- **Scope:**
  - `super_admin` / `admin`: Retrieves all users in the system.
  - `tenant`: Only retrieves team members belonging to their organization (`tenantId = tenant._id`).
- **Query Parameters:** `page`, `limit`, `searchTerm` (matches `name`, `email`), `sort`, `fields`, `status`, `role`.

**Example Request:**
```http
GET /api/v1/users?page=1&limit=10&searchTerm=alex&status=active
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Users retrieved successfully",
  "meta": {
    "total": 3,
    "page": 1,
    "limit": 10,
    "totalPage": 1
  },
  "data": [
    {
      "_id": "674533ab7890ef0011aabbcc",
      "name": "Alex Johnson",
      "email": "alex@acme.com",
      "role": "user",
      "gender": "male",
      "status": "active",
      "verified": true,
      "tenantId": "67450a1b2c3d4e0011223344",
      "createdAt": "2026-11-27T15:00:00.000Z"
    }
  ]
}
```

---

#### 2.5 Create Team Member (Tenant Only)
- **URL:** `/users/create-member`
- **Method:** `POST`
- **Access:** `tenant` only
- **Headers:** `Authorization: Bearer <token>`
- **Business Logic Checks:**
  1. Checks if Tenant has an active subscription (`subscriptionStatus === 'active'`).
  2. Validates plan user quota (`currentMemberCount < plan.features.maxUsers`).
  3. Sends an automated email invitation with login credentials to the team member.

**Request Body:**
```json
{
  "name": "Alex Johnson",
  "email": "alex@acme.com",
  "password": "TemporaryPassword123!",
  "gender": "male"
}
```

**Success Response (201 Created):**
```json
{
  "success": true,
  "statusCode": 201,
  "message": "Team member created successfully",
  "data": {
    "_id": "674533ab7890ef0011aabbcc",
    "name": "Alex Johnson",
    "email": "alex@acme.com",
    "role": "user",
    "gender": "male",
    "verified": true,
    "status": "active",
    "tenantId": "67450a1b2c3d4e0011223344",
    "createdAt": "2026-11-27T15:00:00.000Z"
  }
}
```

**Common Error Responses:**
- `403 Forbidden`: `"You must purchase an active subscription plan before adding team members!"`
- `403 Forbidden`: `"User limit reached! Your subscription plan allows a maximum of 15 users. Please upgrade your plan."`
- `409 Conflict`: `"A user with this email already exists!"`

---

#### 2.6 Update User / Team Member Status
- **URL:** `/users/status/:id`
- **Method:** `PATCH`
- **Access:** `super_admin`, `tenant`
- **Headers:** `Authorization: Bearer <token>`
- **Scope:** Tenant can only change status of members in their organization.

**Request Body:**
```json
{
  "status": "inactive"
}
```
*Allowed values: `"active"`, `"inactive"`*

**Success Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Status updated successfully",
  "data": {
    "_id": "674533ab7890ef0011aabbcc",
    "status": "inactive"
  }
}
```

---

#### 2.7 Assign Subscription to Tenant (Super Admin Only)
- **URL:** `/users/:id/subscription`
- **Method:** `PATCH`
- **Access:** `super_admin` only
- **Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "subscriptionPlanId": "6745088f11aa223344556677",
  "subscriptionStatus": "active"
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Tenant subscription updated successfully by Super Admin",
  "data": {
    "_id": "67450a1b2c3d4e0011223344",
    "name": "Acme Corp",
    "role": "tenant",
    "subscriptionPlanId": {
      "_id": "6745088f11aa223344556677",
      "name": "Professional",
      "price": 29
    },
    "subscriptionStatus": "active"
  }
}
```

---

#### 2.8 Get User by ID
- **URL:** `/users/:id`
- **Method:** `GET`
- **Access:** `super_admin`, `tenant`
- **Headers:** `Authorization: Bearer <token>`

**Success Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Successfully retrieve user by ID",
  "data": {
    "_id": "674533ab7890ef0011aabbcc",
    "name": "Alex Johnson",
    "email": "alex@acme.com",
    "role": "user",
    "status": "active"
  }
}
```

---

#### 2.9 Update Team Member by ID
- **URL:** `/users/:id`
- **Method:** `PATCH`
- **Access:** `super_admin`, `tenant`
- **Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "name": "Alex M. Johnson",
  "gender": "male",
  "password": "NewMemberPassword123!"
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Team member updated successfully",
  "data": {
    "_id": "674533ab7890ef0011aabbcc",
    "name": "Alex M. Johnson",
    "gender": "male"
  }
}
```

---

#### 2.10 Delete User / Team Member by ID
- **URL:** `/users/:id`
- **Method:** `DELETE`
- **Access:** `super_admin`, `tenant`
- **Headers:** `Authorization: Bearer <token>`

**Success Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "User is deleted successfully"
}
```

---

### 3. Subscription Plan Module (`/subscription-plans`)

#### 3.1 Get All Subscription Plans
- **URL:** `/subscription-plans`
- **Method:** `GET`
- **Access:** Public
- **Query Parameters:** `page`, `limit`, `searchTerm` (matches `name`, `description`), `sort`, `fields`, `duration`, `isActive`.

**Success Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Subscription plans retrieved successfully",
  "meta": {
    "total": 3,
    "page": 1,
    "limit": 10,
    "totalPage": 1
  },
  "data": [
    {
      "_id": "6745088f11aa223344556601",
      "name": "Free Starter",
      "description": "Basic plan for small teams to get started",
      "price": 0,
      "duration": "monthly",
      "features": {
        "maxUsers": 3,
        "maxProjects": 3,
        "canUpdateProgress": true
      },
      "isActive": true
    },
    {
      "_id": "6745088f11aa223344556677",
      "name": "Professional",
      "description": "For growing teams needing more capacity",
      "price": 29,
      "duration": "monthly",
      "features": {
        "maxUsers": 15,
        "maxProjects": 20,
        "canUpdateProgress": true
      },
      "isActive": true
    },
    {
      "_id": "6745088f11aa223344556699",
      "name": "Enterprise",
      "description": "Enterprise grade with highest limits",
      "price": 99,
      "duration": "yearly",
      "features": {
        "maxUsers": 100,
        "maxProjects": 200,
        "canUpdateProgress": true
      },
      "isActive": true
    }
  ]
}
```

---

#### 3.2 Get Subscription Plan by ID
- **URL:** `/subscription-plans/:id`
- **Method:** `GET`
- **Access:** Public

**Success Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Subscription plan retrieved successfully",
  "data": {
    "_id": "6745088f11aa223344556677",
    "name": "Professional",
    "description": "For growing teams needing more capacity",
    "price": 29,
    "duration": "monthly",
    "features": {
      "maxUsers": 15,
      "maxProjects": 20,
      "canUpdateProgress": true
    },
    "isActive": true
  }
}
```

---

#### 3.3 Purchase Subscription Plan (Tenant Only)
- **URL:** `/subscription-plans/purchase`
- **Method:** `POST`
- **Access:** `tenant` only
- **Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "planId": "6745088f11aa223344556677"
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Subscription plan purchased successfully",
  "data": {
    "tenant": {
      "_id": "67450a1b2c3d4e0011223344",
      "name": "Acme Corp",
      "email": "jane@example.com",
      "subscriptionPlanId": "6745088f11aa223344556677",
      "subscriptionStatus": "active"
    },
    "plan": {
      "_id": "6745088f11aa223344556677",
      "name": "Professional",
      "price": 29,
      "features": {
        "maxUsers": 15,
        "maxProjects": 20,
        "canUpdateProgress": true
      }
    }
  }
}
```

---

#### 3.4 Get Current Plan & Usage Metrics (`/my-plan`)
- **URL:** `/subscription-plans/my-plan`
- **Method:** `GET`
- **Access:** `tenant`, `user`
- **Headers:** `Authorization: Bearer <token>`
- **Description:** Returns the active plan with calculated real-time usage (used, max, remaining projects & users). Highly useful for UI quota bars!

**Success Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Current subscription plan retrieved successfully",
  "data": {
    "hasActiveSubscription": true,
    "status": "active",
    "plan": {
      "_id": "6745088f11aa223344556677",
      "name": "Professional",
      "price": 29,
      "duration": "monthly",
      "features": {
        "maxUsers": 15,
        "maxProjects": 20,
        "canUpdateProgress": true
      }
    },
    "usage": {
      "users": {
        "used": 4,
        "max": 15,
        "remaining": 11
      },
      "projects": {
        "used": 8,
        "max": 20,
        "remaining": 12
      }
    }
  }
}
```

*When no plan is purchased:*
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Current subscription plan retrieved successfully",
  "data": {
    "hasActiveSubscription": false,
    "message": "No subscription plan purchased yet.",
    "plan": null,
    "status": null
  }
}
```

---

#### 3.5 Create Subscription Plan (Super Admin Only)
- **URL:** `/subscription-plans`
- **Method:** `POST`
- **Access:** `super_admin` only
- **Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "name": "Custom Scale",
  "description": "Tailored for large organizations",
  "price": 199,
  "duration": "yearly",
  "features": {
    "maxUsers": 250,
    "maxProjects": 500,
    "canUpdateProgress": true
  },
  "isActive": true
}
```

**Success Response (201 Created):**
```json
{
  "success": true,
  "statusCode": 201,
  "message": "Subscription plan created successfully",
  "data": {
    "_id": "6745778899aabbccddeeff00",
    "name": "Custom Scale",
    "price": 199,
    "duration": "yearly",
    "features": {
      "maxUsers": 250,
      "maxProjects": 500,
      "canUpdateProgress": true
    },
    "isActive": true
  }
}
```

---

#### 3.6 Update Subscription Plan (Super Admin Only)
- **URL:** `/subscription-plans/:id`
- **Method:** `PATCH`
- **Access:** `super_admin` only
- **Headers:** `Authorization: Bearer <token>`

**Request Body (Partial Update Allowed):**
```json
{
  "name": "Professional Plus",
  "price": 35,
  "features": {
    "maxProjects": 30
  }
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Subscription plan updated successfully",
  "data": {
    "_id": "6745088f11aa223344556677",
    "name": "Professional Plus",
    "price": 35,
    "features": {
      "maxUsers": 15,
      "maxProjects": 30,
      "canUpdateProgress": true
    }
  }
}
```

---

#### 3.7 Toggle Feature in Plan (Super Admin Only)
- **URL:** `/subscription-plans/:id/toggle-feature`
- **Method:** `PATCH`
- **Access:** `super_admin` only
- **Headers:** `Authorization: Bearer <token>`

**Request Body Examples:**
*To toggle progress update permission:*
```json
{
  "featureKey": "canUpdateProgress",
  "value": false
}
```
*To toggle plan availability:*
```json
{
  "featureKey": "isActive",
  "value": false
}
```
*Allowed `featureKey` values: `"canUpdateProgress"`, `"isActive"`, `"maxUsers"`, `"maxProjects"`*

**Success Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Feature 'canUpdateProgress' updated successfully",
  "data": {
    "_id": "6745088f11aa223344556677",
    "features": {
      "canUpdateProgress": false
    }
  }
}
```

---

#### 3.8 Delete Subscription Plan (Super Admin Only)
- **URL:** `/subscription-plans/:id`
- **Method:** `DELETE`
- **Access:** `super_admin` only
- **Headers:** `Authorization: Bearer <token>`

**Success Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Subscription plan deleted successfully"
}
```

---

### 4. Project Management Module (`/projects`)

#### 4.1 Create Project (Tenant Only)
- **URL:** `/projects`
- **Method:** `POST`
- **Access:** `tenant` only
- **Headers:** `Authorization: Bearer <token>`
- **Business Logic Checks:**
  1. Checks if Tenant has active subscription plan.
  2. Checks project quota (`existingProjectsCount < plan.features.maxProjects`).
  3. Verifies that all `assignedUsers` belong to this tenant's organization.

**Request Body:**
```json
{
  "title": "E-Commerce Web Portal",
  "description": "Design and build new customer portal",
  "assignedUsers": [
    "674533ab7890ef0011aabbcc"
  ],
  "status": "planning",
  "progress": 0
}
```
*Optional fields: `description`, `assignedUsers` (array of user IDs), `status` (defaults to `"planning"`), `progress` (defaults to `0`).*

**Success Response (201 Created):**
```json
{
  "success": true,
  "statusCode": 201,
  "message": "Project created successfully",
  "data": {
    "_id": "674555cc8910112233445566",
    "title": "E-Commerce Web Portal",
    "description": "Design and build new customer portal",
    "tenantId": "67450a1b2c3d4e0011223344",
    "assignedUsers": [
      "674533ab7890ef0011aabbcc"
    ],
    "progress": 0,
    "status": "planning",
    "createdAt": "2026-11-27T16:00:00.000Z",
    "updatedAt": "2026-11-27T16:00:00.000Z"
  }
}
```

**Common Error Responses:**
- `403 Forbidden`: `"You must purchase an active subscription plan before creating projects!"`
- `403 Forbidden`: `"Project limit reached! Your plan allows a maximum of 20 projects. Please upgrade your plan."`
- `400 Bad Request`: `"One or more assigned users do not belong to your organization!"`

---

#### 4.2 Get All Projects
- **URL:** `/projects`
- **Method:** `GET`
- **Access:** `super_admin`, `tenant`, `user`
- **Headers:** `Authorization: Bearer <token>`
- **Multi-Tenant Scoping:**
  - `super_admin`: Sees all projects (or pass `?tenantId=<id>` to filter).
  - `tenant`: Automatically scoped to own organization projects (`tenantId = currentUser.id`).
  - `user`: Automatically filtered to projects where `tenantId = user.tenantId` AND user is assigned (`assignedUsers` contains `user.id`).
- **Query Parameters:** `page`, `limit`, `searchTerm` (matches `title`, `description`), `status`, `sort`, `fields`.

**Example Request:**
```http
GET /api/v1/projects?page=1&limit=10&status=in_progress&searchTerm=Portal
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Projects retrieved successfully",
  "meta": {
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPage": 1
  },
  "data": [
    {
      "_id": "674555cc8910112233445566",
      "title": "E-Commerce Web Portal",
      "description": "Design and build new customer portal",
      "status": "in_progress",
      "progress": 35,
      "tenantId": {
        "_id": "67450a1b2c3d4e0011223344",
        "name": "Acme Corp",
        "email": "jane@example.com"
      },
      "assignedUsers": [
        {
          "_id": "674533ab7890ef0011aabbcc",
          "name": "Alex Johnson",
          "email": "alex@acme.com"
        }
      ],
      "createdAt": "2026-11-27T16:00:00.000Z"
    }
  ]
}
```

---

#### 4.3 Get Project by ID
- **URL:** `/projects/:id`
- **Method:** `GET`
- **Access:** `super_admin`, `tenant`, `user`
- **Headers:** `Authorization: Bearer <token>`
- **Permission Checks:**
  - `tenant`: Must own the project (`project.tenantId === currentUser.id`).
  - `user`: Must be assigned in `project.assignedUsers`.

**Success Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Project retrieved successfully",
  "data": {
    "_id": "674555cc8910112233445566",
    "title": "E-Commerce Web Portal",
    "description": "Design and build new customer portal",
    "status": "in_progress",
    "progress": 35,
    "tenantId": {
      "_id": "67450a1b2c3d4e0011223344",
      "name": "Acme Corp",
      "email": "jane@example.com"
    },
    "assignedUsers": [
      {
        "_id": "674533ab7890ef0011aabbcc",
        "name": "Alex Johnson",
        "email": "alex@acme.com"
      }
    ]
  }
}
```

**Common Error Responses:**
- `403 Forbidden`: `"Access denied to this project!"` (if tenant does not own project)
- `403 Forbidden`: `"You are not assigned to this project!"` (if team member is not assigned)
- `404 Not Found`: `"Project not found!"`

---

#### 4.4 Update Project Details (Tenant Only)
- **URL:** `/projects/:id`
- **Method:** `PATCH`
- **Access:** `tenant` only
- **Headers:** `Authorization: Bearer <token>`

**Request Body (Partial Update):**
```json
{
  "title": "E-Commerce Web Portal v2",
  "description": "Updated project scope and timeline",
  "assignedUsers": [
    "674533ab7890ef0011aabbcc",
    "674588990011223344556677"
  ],
  "status": "in_progress"
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Project updated successfully",
  "data": {
    "_id": "674555cc8910112233445566",
    "title": "E-Commerce Web Portal v2",
    "status": "in_progress",
    "assignedUsers": [
      {
        "_id": "674533ab7890ef0011aabbcc",
        "name": "Alex Johnson",
        "email": "alex@acme.com"
      }
    ]
  }
}
```

---

#### 4.5 Update Project Progress
- **URL:** `/projects/:id/progress`
- **Method:** `PATCH`
- **Access:** `tenant`, `user` (Assigned team member)
- **Headers:** `Authorization: Bearer <token>`
- **Business Logic & Auto Status Transitions:**
  1. Checks if Tenant's subscription plan has `canUpdateProgress: true`. If `false`, returns `403 Forbidden`.
  2. If `progress === 100` and no explicit status is passed, status automatically transitions to `"completed"`.
  3. If `0 < progress < 100` and current status is `"planning"`, status automatically transitions to `"in_progress"`.

**Request Body:**
```json
{
  "progress": 100
}
```
*Optional: `"status": "completed"`*

**Success Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Project progress updated successfully",
  "data": {
    "_id": "674555cc8910112233445566",
    "title": "E-Commerce Web Portal",
    "progress": 100,
    "status": "completed",
    "assignedUsers": [
      {
        "_id": "674533ab7890ef0011aabbcc",
        "name": "Alex Johnson",
        "email": "alex@acme.com"
      }
    ]
  }
}
```

**Common Error Responses:**
- `403 Forbidden`: `"Your subscription plan does not allow progress updates. Please upgrade your plan!"`
- `403 Forbidden`: `"You cannot update progress for a project you are not assigned to!"`
- `400 Bad Request`: `"Progress cannot exceed 100%"`

---

#### 4.6 Delete Project (Tenant Only)
- **URL:** `/projects/:id`
- **Method:** `DELETE`
- **Access:** `tenant` only
- **Headers:** `Authorization: Bearer <token>`

**Success Response (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Project deleted successfully"
}
```

---

## 💡 Frontend Integration Workflow & User Journeys

Here is the recommended step-by-step implementation guide for your frontend state management and views:

### Journey 1: Tenant Onboarding & Activation
```
1. [User submits Signup Form] 
   -> POST /auth/signup
   -> Receive response with message & temp token
   -> Redirect user to Verify OTP Screen

2. [User enters 6-digit OTP code]
   -> POST /auth/verify-email { email, oneTimeCode }
   -> Save `token` and `refreshToken` in localStorage/Cookies
   -> User is now authenticated & verified

3. [Select Subscription Plan]
   -> GET /subscription-plans (render pricing table)
   -> Tenant clicks 'Subscribe' on a plan
   -> POST /subscription-plans/purchase { planId }
   -> Active plan assigned!

4. [Dashboard Overview]
   -> GET /subscription-plans/my-plan (renders remaining user and project quota)
```

### Journey 2: Team Member Invitation & Collaboration
```
1. [Tenant invites Team Member]
   -> POST /users/create-member { name, email, password, gender }
   -> Checks plan maxUsers quota
   -> Automated invitation email sent to member with their credentials

2. [Tenant creates Project & Assigns Member]
   -> POST /projects { title, description, assignedUsers: [memberId] }
   -> Checks plan maxProjects quota

3. [Team Member logs in]
   -> POST /auth/login { email, password }
   -> GET /projects (automatically returns only projects assigned to this member)

4. [Team Member updates task progress]
   -> PATCH /projects/:id/progress { progress: 75 }
   -> Plan feature `canUpdateProgress` is verified
   -> Project status automatically progresses
```

### Journey 3: Forgot Password Flow
```
1. [User clicks 'Forgot Password']
   -> POST /auth/forget-password { email }
   -> OTP sent to email

2. [User enters OTP]
   -> POST /auth/verify-email { email, oneTimeCode }
   -> Response data contains a unique crypto reset token string:
      "data": "a3f5b9c1d0e4f2a7b8c9d0e1f2a3b4c5d6e7f8a9"

3. [User inputs New Password & Confirms]
   -> POST /auth/reset-password
   -> Headers: { "resettoken": "a3f5b9c1d0e4f2a7b8c9d0e1f2a3b4c5d6e7f8a9" }
   -> Body: { newPassword, confirmPassword }
   -> Password successfully updated! Redirect to Login screen.
```

### Journey 4: Token Expiration & Axios Interceptor Pattern
Configure your Axios or Fetch client with an interceptor:
```typescript
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api/v1",
});

// Attach Access Token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Refresh Token on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem("refreshToken");
      if (refreshToken) {
        try {
          const res = await axios.post("http://localhost:5000/api/v1/auth/refresh-token", {
            token: refreshToken,
          });
          const newAccessToken = res.data.data.accessToken;
          localStorage.setItem("accessToken", newAccessToken);
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return api(originalRequest);
        } catch (refreshErr) {
          localStorage.clear();
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
```
