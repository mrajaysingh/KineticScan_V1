# API Specification

All endpoints are prefixed with `/api/v1`.
All inputs and outputs are validated using Zod.

## 1. Scans

### `POST /scans`
Initiates a new scan.
**Request Body**:
```json
{
  "url": "https://example.com"
}
```
**Response (202 Accepted)**:
```json
{
  "scanId": "uuid-v4-string",
  "status": "queued",
  "target": "example.com"
}
```

### `GET /scans/:id/status`
Returns the real-time progress of the scan.
**Response (200 OK)**:
```json
{
  "scanId": "uuid-v4-string",
  "status": "running",
  "progress": {
    "http": "completed",
    "tls": "completed",
    "dns": "running",
    "tech": "waiting",
    "js": "waiting",
    "exposure": "waiting",
    "risk": "waiting"
  }
}
```

### `GET /scans/:id/findings`
Returns the findings for a completed scan.
**Response (200 OK)**:
```json
{
  "scanId": "uuid-v4-string",
  "score": 82,
  "grade": "B",
  "findings": [
    {
      "id": "HDR-001",
      "category": "headers",
      "severity": "MEDIUM",
      "title": "Missing Content-Security-Policy",
      ...
    }
  ]
}
```

### `GET /scans/:id/report`
Downloads the final PDF or JSON report.

### `POST /scans/:id/cancel`
Cancels an ongoing scan (admin/owner only).

## 2. Targets

### `GET /targets/:domain`
Returns historical scan information for a specific domain.
