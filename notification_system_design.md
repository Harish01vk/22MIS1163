# Stage 1

# Overview

The Campus Notifications Microservice is designed to deliver real-time notifications to students regarding:

- Placements
- Events
- Results

The system supports:
- Notification creation
- Notification retrieval
- Mark as read
- Delete notification
- Real-time notification delivery

---

# REST API DESIGN

## Base URL

```txt
/api/v1
```

---

# 1. Create Notification

## Endpoint

```txt
POST /api/v1/notifications
```

## Headers

```json
{
  "Content-Type": "application/json"
}
```

## Request Body

```json
{
  "studentId": 1042,
  "type": "Placement",
  "title": "Placement Opportunity",
  "message": "CSX Corporation hiring for SDE roles",
  "priority": 10
}
```

## Response

```json
{
  "success": true,
  "notificationId": "8c3d2e1a",
  "message": "Notification created successfully"
}
```

---

# 2. Get All Notifications

## Endpoint

```txt
GET /api/v1/notifications/:studentId
```

## Response

```json
{
  "notifications": [
    {
      "id": "8c3d2e1a",
      "type": "Placement",
      "title": "Placement Opportunity",
      "message": "CSX Corporation hiring",
      "isRead": false,
      "createdAt": "2026-05-16T10:30:00Z"
    }
  ]
}
```

---

# 3. Mark Notification As Read

## Endpoint

```txt
PUT /api/v1/notifications/:notificationId/read
```

## Response

```json
{
  "success": true,
  "message": "Notification marked as read"
}
```

---

# 4. Delete Notification

## Endpoint

```txt
DELETE /api/v1/notifications/:notificationId
```

## Response

```json
{
  "success": true,
  "message": "Notification deleted successfully"
}
```

---

# 5. Get Unread Notifications

## Endpoint

```txt
GET /api/v1/notifications/:studentId/unread
```

## Response

```json
{
  "count": 5,
  "notifications": []
}
```

---

# REAL-TIME NOTIFICATION MECHANISM

## Suggested Technology

```txt
WebSockets using Socket.IO
```

## Why Socket.IO?

- Real-time bidirectional communication
- Fast notification delivery
- Automatic reconnection
- Scalable
- Easy frontend integration

## Event Flow

### Backend emits event

```txt
notification:new
```

### Frontend listens

```txt
socket.on("notification:new")
```

## Real-Time Flow

1. HR/Admin creates notification
2. Notification saved in DB
3. Socket.IO emits notification
4. Connected students instantly receive updates

---

# Stage 2

# Suggested Database

## PostgreSQL

### Why PostgreSQL?

- ACID compliance
- Reliable transactions
- Strong indexing support
- Scalable
- Efficient querying
- Good support for large datasets

---

# DATABASE SCHEMA

## Students Table

```sql
CREATE TABLE students (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(150)
);
```

---

## Notifications Table

```sql
CREATE TABLE notifications (
    id UUID PRIMARY KEY,
    student_id INT REFERENCES students(id),
    type VARCHAR(20),
    title VARCHAR(255),
    message TEXT,
    priority INT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

# SAMPLE QUERIES

## Insert Notification

```sql
INSERT INTO notifications (
    id,
    student_id,
    type,
    title,
    message,
    priority
)
VALUES (
    gen_random_uuid(),
    1042,
    'Placement',
    'Placement Opportunity',
    'CSX Corporation hiring',
    10
);
```

---

## Fetch Notifications

```sql
SELECT *
FROM notifications
WHERE student_id = 1042
ORDER BY created_at DESC;
```

---

## Fetch Unread Notifications

```sql
SELECT *
FROM notifications
WHERE student_id = 1042
AND is_read = FALSE
ORDER BY created_at DESC;
```

---

# SCALING PROBLEMS

As data grows:
- Slow queries
- High DB load
- Increased latency
- Heavy read operations

---

# SOLUTIONS

## Indexing

```sql
CREATE INDEX idx_student_read
ON notifications(student_id, is_read);
```

---

## Pagination

Use:

```txt
LIMIT + OFFSET
```

---

## Caching

Use:

```txt
Redis
```

to cache frequently accessed notifications.

---

## Database Partitioning

Partition notifications by:
- student_id
- created_at

---

# Stage 3

# Is The Query Accurate?

```sql
SELECT *
FROM notifications
WHERE studentID = 1042
AND isRead = false
ORDER BY createdAt DESC;
```

Yes, logically accurate.

---

# Why Is It Slow?

Reasons:
- 5 million records
- Full table scans
- Missing indexes
- Sorting overhead

Time complexity:

```txt
O(n log n)
```

---

# Better Solution

## Composite Index

```sql
CREATE INDEX idx_notifications
ON notifications(student_id, is_read, created_at DESC);
```

This reduces query time significantly.

Expected complexity:

```txt
O(log n)
```

---

# Should We Add Indexes On Every Column?

No.

## Why?

Too many indexes:
- Increase storage
- Slow INSERT/UPDATE operations
- Increase maintenance overhead

Indexes should only be added on:
- frequently searched columns
- JOIN columns
- ORDER BY columns

---

# Placement Notifications Query

```sql
SELECT DISTINCT student_id
FROM notifications
WHERE type = 'Placement'
AND created_at >= NOW() - INTERVAL '7 days';
```

---

# Stage 4

# Problem

Notifications are fetched on every page load causing:
- High DB load
- Slow API responses
- Bad user experience

---

# Solutions

## 1. Redis Caching

Cache recent notifications.

### Pros
- Extremely fast
- Reduces DB load

### Cons
- Cache invalidation complexity

---

## 2. Pagination

Load notifications gradually.

### Pros
- Smaller API payloads
- Faster response

### Cons
- Multiple API calls

---

## 3. Lazy Loading

Load notifications only when notification panel opens.

### Pros
- Reduces unnecessary requests

### Cons
- Slight initial delay

---

## 4. WebSockets

Push notifications in real-time instead of polling.

### Pros
- Real-time updates
- Fewer API requests

### Cons
- Persistent socket connection overhead

---

# Stage 5

# Problems In Existing Implementation

```txt
- Sequential processing
- Slow execution
- No retry mechanism
- Failure handling missing
- Not scalable
- DB and email tightly coupled
```

---

# What Happens If Email Fails?

200 students may:
- receive DB notification
- but not receive email

This creates inconsistency.

---

# Better Architecture

Use:
- Message Queue
- Worker Services
- Retry Mechanism

Suggested:

```txt
RabbitMQ / Kafka
```

---

# Improved Flow

1. Save notification to DB
2. Push job to queue
3. Workers process emails independently
4. Retry failed jobs

---

# Revised Pseudocode

```python
function notify_all(student_ids, message):

    for student_id in student_ids:

        save_to_db(student_id, message)

        queue.publish({
            student_id: student_id,
            message: message
        })
```

---

# Worker Service

```python
worker():

    while True:

        job = queue.consume()

        try:
            send_email(job.student_id, job.message)

            push_to_app(job.student_id, job.message)

        except:
            retry(job)
```

---

# Should DB Save And Email Happen Together?

No.

## Why?

Email delivery is:
- slow
- unreliable
- external dependency

DB save must happen first to guarantee persistence.

---

# Stage 6

# Priority Inbox Design

Priority determined using:
- Notification type weight
- Recency

---

# Weight Mapping

```txt
Placement = 3
Result = 2
Event = 1
```

---

# Efficient Top 10 Strategy

Use:

```txt
Min Heap / Priority Queue
```

Complexity:

```txt
O(log n)
```

Efficient for streaming notifications.

---

# Sample TypeScript Code

Create:

```txt
priorityInbox.ts
```

```ts
interface Notification {
  id: string;
  type: string;
  message: string;
  timestamp: string;
}

const notifications: Notification[] = [
  {
    id: "1",
    type: "Placement",
    message: "Amazon hiring",
    timestamp: "2026-05-16T10:00:00"
  },
  {
    id: "2",
    type: "Event",
    message: "Tech Fest",
    timestamp: "2026-05-16T09:00:00"
  },
  {
    id: "3",
    type: "Result",
    message: "Semester Results",
    timestamp: "2026-05-16T11:00:00"
  }
];

function getWeight(type: string): number {
  switch (type) {
    case "Placement":
      return 3;
    case "Result":
      return 2;
    case "Event":
      return 1;
    default:
      return 0;
  }
}

const sortedNotifications = notifications.sort((a, b) => {

  const scoreA =
    getWeight(a.type) +
    new Date(a.timestamp).getTime();

  const scoreB =
    getWeight(b.type) +
    new Date(b.timestamp).getTime();

  return scoreB - scoreA;
});

const top10 = sortedNotifications.slice(0, 10);

console.log(top10);
```

---

# RUN COMMAND

```bash
npx ts-node priorityInbox.ts
```

---

# FINAL GIT COMMANDS

```bash
git add .

git commit -m "complete notification system design stages"

git push origin main
```
