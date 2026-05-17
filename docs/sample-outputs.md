# Sample API Outputs

## POST /auth/signup
**Request:**
```json
{ "name": "Aryan Sharma", "email": "aryan@example.com", "password": "securepass123" }
```
**Response (201):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "USR_A1B2C3D4",
    "name": "Aryan Sharma",
    "email": "aryan@example.com"
  }
}
```

---

## POST /notes
**Response (201):**
```json
{
  "note": {
    "id": "NOTE_E5F6G7H8",
    "user_id": "USR_A1B2C3D4",
    "title": "Sprint Planning Q3",
    "content": "",
    "tags": ["work", "planning"],
    "category": "Work",
    "is_archived": false,
    "is_public": false,
    "share_id": null,
    "ai_summary": null,
    "ai_action_items": [],
    "ai_suggested_title": null,
    "created_at": "2026-05-15T10:30:00Z",
    "updated_at": "2026-05-15T10:30:00Z"
  }
}
```

---

## POST /notes/:id/generate-summary
**Request body:** (none required — uses saved note content)

**Response (200):**
```json
{
  "summary": "This note captures the sprint planning session for Q3. The team discussed upcoming feature priorities, identified blockers from the previous sprint, and aligned on delivery timelines for the mobile dashboard feature.",
  "action_items": [
    "Prepare UI mockups for the new dashboard by Friday",
    "Review and finalize API structure with the backend team",
    "Schedule design review with stakeholders next week",
    "Update project tracker with new sprint tasks"
  ],
  "suggested_title": "Q3 Sprint Planning — Dashboard Feature"
}
```

---

## GET /shared/:shareId
**Response (200):**
```json
{
  "note": {
    "id": "NOTE_E5F6G7H8",
    "title": "Q3 Sprint Planning — Dashboard Feature",
    "content": "## Sprint Goals\n\nFocus for this sprint: complete the mobile dashboard MVP...",
    "tags": ["work", "planning", "sprint"],
    "category": "Work",
    "is_public": true,
    "share_id": "a3f9c12b8e4d",
    "ai_summary": "This note captures the sprint planning session...",
    "ai_action_items": ["Prepare UI mockups", "Review API structure"],
    "author_name": "Aryan Sharma",
    "created_at": "2026-05-15T10:30:00Z",
    "updated_at": "2026-05-15T11:45:00Z"
  }
}
```

---

## GET /insights
**Response (200):**
```json
{
  "stats": {
    "totalNotes": 12,
    "archivedNotes": 3,
    "publicNotes": 4,
    "aiUsed": 8,
    "totalTokens": 14250
  },
  "recentNotes": [
    { "id": "NOTE_E5F6G7H8", "title": "Q3 Sprint Planning", "updated_at": "2026-05-15T11:45:00Z", "tags": ["work", "planning"] },
    { "id": "NOTE_I9J0K1L2", "title": "Book Notes: Deep Work", "updated_at": "2026-05-14T09:20:00Z", "tags": ["reading", "productivity"] }
  ],
  "topTags": [
    { "tag": "work", "count": 6 },
    { "tag": "planning", "count": 4 },
    { "tag": "ideas", "count": 3 },
    { "tag": "reading", "count": 2 }
  ],
  "weeklyActivity": [
    { "date": "2026-05-09", "count": 2 },
    { "date": "2026-05-10", "count": 0 },
    { "date": "2026-05-11", "count": 3 },
    { "date": "2026-05-12", "count": 1 },
    { "date": "2026-05-13", "count": 4 },
    { "date": "2026-05-14", "count": 2 },
    { "date": "2026-05-15", "count": 1 }
  ],
  "categories": [
    { "category": "Work", "count": 6 },
    { "category": "Personal", "count": 3 },
    { "category": "Ideas", "count": 2 },
    { "category": "Learning", "count": 1 }
  ]
}
```
