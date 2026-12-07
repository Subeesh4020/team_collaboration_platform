# Team Collaboration Platform — API Documentation

> **Status:** Working API reference for the authentication endpoints discussed in the project.
>
> **Important:** Confirm every route, field name, status code, and response shape against `backend/src/modules/auth/auth.routes.ts`, the controllers, and schemas before treating this document as the final API contract. Examples below are illustrative where the implementation details were not available during regeneration.

## Base URL

```text
http://localhost:4000/api/v1
```

All paths below are relative to this base URL.

## Authentication overview

- Protected endpoints use an access token in the `Authorization` header:
  `Authorization: Bearer <access_token>`
- The refresh token is handled through an HTTP cookie. Browser clients should send requests with credentials enabled (`withCredentials: true`).
- Do not store or send the refresh token in a JSON request body unless the backend implementation explicitly requires it.
- Access-token lifetime, refresh-cookie name, cookie attributes, and token rotation behavior must match the backend configuration.

## Common response conventions

The examples show the intended information, not a guarantee of the exact serialized response. Match the actual controller response envelope.

### Success

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

### Error

```json
{
  "success": false,
  "message": "A descriptive error message"
}
```

Validation errors may include field-level details depending on the error middleware.

---

# Authentication endpoints

## 1. Register

**`POST /auth/register`**

Creates a user account.

**Authentication:** Not required.

### Request body

```json
{
  "email": "jane@example.com",
  "password": "StrongPassword123!"
  "cPassword": "StrongPassword123!"
}
```

### Expected behavior

- Validates the supplied registration fields.
- Creates the user account if the email is available.
- The backend may send an email-verification message if email verification is enabled.

### Possible errors

- `400` — Invalid input or email already in use.
- `409` — Conflict, if duplicate accounts use this status.
- `429` — Rate limit exceeded.
- `500` — Unexpected server error.

---

## 2. Login

**`POST /auth/login`**

Authenticates a user and establishes an authenticated session.

**Authentication:** Not required.

### Request body

```json
{
  "email": "jane@example.com",
  "password": "StrongPassword123!"
}
```

### Expected behavior

- Validates the credentials.
- Returns an access token or the project's corresponding authentication payload.
- Sets the refresh-token cookie when the implementation uses cookie-based refresh tokens.

### Request configuration for browser clients

```ts
await axios.post(
  `${API_BASE_URL}/auth/login`,
  { email, password },
  { withCredentials: true }
);
```

### Possible errors

- `400` — Invalid request.
- `401` — Invalid credentials.
- `403` — Account is not permitted to log in (for example, verification required), if enforced.
- `429` — Rate limit exceeded.

---

## 3. Refresh access token

**`POST /auth/session`**

Uses the refresh-token cookie to obtain a new access token.

**Authentication:** Refresh cookie required.

### Request body

No JSON body is expected when the refresh token is supplied through the cookie.

### Request configuration

```ts
await axios.post(
  `${API_BASE_URL}/auth/session`,
  {},
  { withCredentials: true }
);
```

### Expected behavior

- Validates the refresh token/session.
- Issues a new access token.
- Applies refresh-token rotation and reuse detection if enabled by the backend.
- Rejects revoked, expired, invalid, or reused refresh tokens according to the session-security implementation.

### Possible errors

- `401` — Missing, invalid, expired, or revoked refresh token.
- `403` — Token/session rejected by security policy, if distinguished by the implementation.
- `429` — Rate limit exceeded.

---

## 4. Logout

**`POST /auth/logout`**

Logs out the current session and clears the refresh-token cookie.

**Authentication:** Uses the current session/refresh cookie; exact middleware requirements must match the route implementation.

### Request

No JSON body is expected unless the backend route specifies otherwise.

### Request configuration

```ts
await axios.post(
  `${API_BASE_URL}/auth/logout`,
  {},
  { withCredentials: true }
);
```

### Expected behavior

- Revokes or invalidates the current session/refresh token.
- Clears the refresh-token cookie using matching cookie options.
- The client should discard its in-memory access token.

---

## 5. Forgot password

**`POST /auth/forgot-password`**

Requests a password-reset email.

**Authentication:** Not required.

### Request body

```json
{
  "email": "jane@example.com"
}
```

### Expected behavior

- Accepts the account email.
- Initiates the password-reset flow when an eligible account exists.
- Prefer a generic success message so the endpoint does not reveal whether an email is registered.

### Possible errors

- `400` — Invalid email/request.
- `429` — Rate limit exceeded.
- `500` — Unexpected server error.

---

## 6. Verify password-reset token

**`POST /auth/reset-password/verify`**

Validates a password-reset token before the client proceeds with the reset flow.

**Authentication:** Not required; reset token required.

### Request body

```json
{
  "token": "<password_reset_token>"
}
```

### Expected behavior

- Validates the supplied reset token.
- Rejects invalid, expired, or already-used tokens.
- The exact success payload depends on the controller implementation.

---

## 7. Reset password

**`POST /auth/reset-password`**

Sets a new password using the password-reset token.

**Authentication:** Not required; reset token required.

### Request body

```json
{
  "token": "<password_reset_token>",
  "password": "NewStrongPassword123!"
}
```

> Check the backend schema for the exact new-password property name (for example, `password` or `newPassword`) before wiring the frontend.

### Expected behavior

- Validates the reset token.
- Validates the new password against the backend password policy.
- Updates the password and invalidates the reset token.
- Consider revoking existing sessions after a successful password reset; document this only if implemented.

### Possible errors

- `400` — Invalid token or password.
- `401` — Token rejected, if the implementation uses this status.
- `410` — Expired token, if distinguished.
- `429` — Rate limit exceeded.

---

## 8. Verify email

**`POST /auth/verify-email`**

Verifies an email address using the verification token.

**Authentication:** Not required; verification token required.

### Request body

```json
{
  "token": "<email_verification_token>"
}
```

### Expected behavior

- Validates the email-verification token.
- Marks the corresponding email address as verified.
- Rejects invalid, expired, or already-used tokens as defined by the implementation.

---

## 9. Change password

**`PATCH /auth/change-password`**

Changes the password for an authenticated user.

**Authentication:** Bearer access token required.

### Headers

```http
Authorization: Bearer <access_token>
```

### Request body

```json
{
  "currentPassword": "CurrentPassword123!",
  "newPassword": "NewStrongPassword123!"
}
```

> Confirm the exact property names against the request schema.

### Expected behavior

- Verifies the current password.
- Validates and stores the new password.
- Session revocation behavior must match the backend implementation.

---


# Frontend integration notes

## API base URL

Keep the base URL in the frontend environment configuration rather than hardcoding it in individual API modules.

```env
VITE_API_BASE_URL=http://localhost:4000/api/v1
```

Use the actual variable name already configured in the frontend project.

## Axios example

```ts
import axios from "axios";

export const authApi = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});
```

If the application uses a separate access-token interceptor, attach the access token to protected requests there. Do not attach a stale access token to the refresh request if the refresh endpoint is designed to authenticate only through the refresh cookie.

## Cookie and CORS requirements

For browser-based cookie authentication:

- The frontend must send credentialed requests.
- The backend CORS configuration must allow the exact frontend origin and credentials.
- The refresh cookie's `SameSite`, `Secure`, `HttpOnly`, path, and domain settings must be compatible with the deployment environment.
- JavaScript must not attempt to read an `HttpOnly` refresh cookie.

## Security notes

- Never commit `.env` files, cookies, access tokens, refresh tokens, reset tokens, or verification tokens.
- Do not log passwords or token values.
- Apply rate limits to login, registration, forgot-password, and token-verification endpoints.
- Return generic forgot-password responses to reduce account enumeration.
- Validate all request bodies on the server.
- Ensure session ownership checks are performed when revoking a session.

---