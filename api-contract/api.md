# GeoAudit API Contract

## Authentication

### POST /api/auth/login

Request

```json
{
  "email": "admin@bit.edu.in",
  "password": "admin123"
}
```

Response

```json
{
  "success": true,
  "token": "JWT_TOKEN",
  "role": "admin",
  "user": {
    "id": "1",
    "name": "Administrator"
  }
}
```