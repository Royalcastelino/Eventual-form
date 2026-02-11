# Eventually Consistent Form

This project demonstrates a form submission flow that handles eventual consistency, retry logic, and duplicate prevention.

## State Transitions

The form manages five distinct states:
- **idle**: Ready for user input
- **submitting**: Request in-flight
- **retrying**: Temporary failure, waiting for backoff
- **success**: Request processed successfully
- **failed**: Maximum retries reached or permanent error

## Retry Logic

When the server returns a `503 Service Unavailable` error:
1. The client automatically retries up to 3 times
2. Uses incremental backoff: 1s, 2s, 3s between attempts
3. After 3 failed retries, shows an error message

## How Duplicates Are Prevented

Each submission generates a unique idempotency key (UUID):
- The same key is used for all retry attempts within a single submission
- The server tracks processed keys in memory
- If a key has already been processed, the server returns success without re-executing
- This ensures a payment is never processed twice, even with retries

## Running the App

**Backend:**
```bash
node server/index.js
```

**Frontend:**
```bash
npm install
npm run dev
```
