# Database Schema

We use PostgreSQL with Prisma ORM.

## ERD Diagram
```mermaid
erDiagram
    Target ||--o{ Scan : has
    Scan ||--o{ ScanFinding : contains
    Scan ||--o{ Technology : detects
    Finding ||--o{ ScanFinding : links
    Technology ||--o{ Vulnerability : has
    User ||--o{ Scan : initiates

    Target {
        string id PK
        string domain
        string normalized_domain
        datetime created_at
        datetime last_scanned_at
    }

    Scan {
        string id PK
        string target_id FK
        string status
        datetime started_at
        datetime completed_at
        int score
        string grade
    }

    Finding {
        string id PK
        string rule_id
        string category
        string title
        string severity
        string description
        string impact
        string recommendation
        json references
    }

    ScanFinding {
        string scan_id FK
        string finding_id FK
        string evidence
        json metadata
    }

    Technology {
        string id PK
        string scan_id FK
        string name
        string category
        string version
        string confidence
    }

    Vulnerability {
        string id PK
        string tech_id FK
        string cve_id
        string severity
        string summary
        json metadata
    }
```
