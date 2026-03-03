# API Contract (MVP)

Base URL: `http://localhost:3000`

Auth:
- Header: `Authorization: Bearer <jwt>`
- JWT payload: `userId`, `email`, `role`

## Data model (initial)

### users
- `id` string
- `email` string (unique)
- `name` string
- `role` enum: `admin | client`
- `avatarUrl` string nullable

### clients
- `id` string
- `name` string
- `email` string (unique)
- `company` string nullable
- `avatarUrl` string nullable
- `isActive` boolean

### videos
- `id` string
- `clientId` string (FK -> clients.id)
- `title` string
- `description` string
- `thumbnailUrl` string
- `videoUrl` string
- `duration` number
- `uploadedAt` ISO datetime
- `deadline` ISO datetime
- `status` enum: `pending | approved | rejected`
- `priority` enum: `low | medium | high`
- `type` string
- `feedback` string nullable
- `feedbackCategories` string[] nullable
- `storageProvider` enum: `direct-url | google-drive`
- `googleDriveFileId` string nullable

### reviews
- `id` string
- `videoId` string (FK -> videos.id)
- `status` enum: `approved | rejected`
- `feedback` string nullable
- `feedbackCategories` string[]
- `reviewedBy` string (email)
- `reviewedAt` ISO datetime

### drive_mappings
- `clientId` string (FK -> clients.id)
- `clientName` string
- `googleDriveFolderId` string
- `lastSync` ISO datetime nullable

## Endpoints

## POST `/api/auth/google`
- Public route
- Body:
```json
{
  "credential": "google-id-token"
}
```
- Response `200`:
```json
{
  "success": true,
  "token": "jwt",
  "user": {
    "id": "google-sub",
    "email": "user@email.com",
    "name": "User Name",
    "role": "client",
    "avatarUrl": "https://..."
  }
}
```

## GET `/api/videos`
- Roles: `admin | client`
- Query params:
  - `status` optional (`pending|approved|rejected`)
  - `clientId` optional (admin only)
- Response `200`:
```json
{
  "success": true,
  "videos": []
}
```

## POST `/api/reviews`
- Roles: `admin | client`
- Body:
```json
{
  "videoId": "1",
  "status": "approved",
  "feedback": "optional",
  "feedbackCategories": ["Edicao", "Audio"]
}
```
- Rules:
  - `status` must be `approved` or `rejected`
  - client can only review own videos
- Response `200`:
```json
{
  "success": true,
  "review": {},
  "video": {}
}
```

## GET `/api/clients`
- Role: `admin`
- Response `200`:
```json
{
  "success": true,
  "clients": []
}
```

## GET `/api/metrics`
- Role: `admin`
- Response `200`:
```json
{
  "success": true,
  "metrics": {
    "totalClients": 0,
    "totalVideos": 0,
    "pendingVideos": 0,
    "approvalRate": 0,
    "avgReviewHours": 0,
    "recentActivity": []
  }
}
```

## GET `/api/drive/client-folders`
- Role: `admin`
- Response `200`:
```json
{
  "success": true,
  "mappings": []
}
```

## POST `/api/drive/sync`
- Role: `admin`
- Response `200`:
```json
{
  "success": true,
  "message": "Drive sync started",
  "videos": []
}
```
