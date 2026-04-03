# AI Ticket Triage — Smart Support Classification

An AI-powered support ticket triage system that automatically classifies, prioritizes, and routes support tickets using intelligent keyword-based heuristics. Built with React, Node.js/Express, and MongoDB.

---

## 🚀 Setup & Run

```bash
docker-compose up --build
```

| Service  | URL                            |
| -------- | ------------------------------ |
| Frontend | http://localhost:3000           |
| Backend  | http://localhost:8000           |
| API Test | GET http://localhost:8000/tickets |

### Running Tests

```bash
cd backend
npm install
npm test
```

---

## 🏗️ Architecture

The backend follows a clean **Controller → Service → Analyzer** layered architecture:

```
Request → Route → Controller → Service → Analyzer (pure function)
                                  ↓
                               MongoDB
```

| Layer            | Responsibility                                                                                 |
| ---------------- | ---------------------------------------------------------------------------------------------- |
| **Controller**   | HTTP concerns — request validation, response formatting, error codes                           |
| **Service**      | Business orchestration — calls the analyzer, persists to DB, retrieves history                  |
| **Analyzer**     | Pure classification logic — keyword matching, priority, urgency, confidence. No side effects.  |
| **Config (JSON)**| All keyword lists and priority signals are config-driven — no hardcoded values in logic files  |

### Why this separation?

- **Testability**: The analyzer is a pure function with zero dependencies on Express or MongoDB. It can be unit tested in isolation with Jest.
- **Maintainability**: Adding new categories or priority signals only requires editing `keywords.json` — no code changes.
- **Single Responsibility**: Each layer has one job, making the codebase easy to reason about and extend.

---

## 📦 Data Model

### Why MongoDB?

Ticket classification results are **document-shaped** by nature:
- Each ticket contains nested arrays (`keywords: [String]`)
- Results are self-contained with no relational joins across tables
- The schema is flexible — adding new fields (e.g., `assignedTeam`, `resolutionNotes`) requires no migrations
- MongoDB's document model maps 1:1 to the JSON API responses, eliminating ORM serialization complexity

### Schema

```js
{
  message:            String,    // required, max 5000 chars
  category:           String,    // enum: Billing, Technical, Account, Feature Request, Security, Other
  priority:           String,    // enum: P0, P1, P2, P3
  urgency:            Boolean,
  confidence:         Number,    // 0.0 – 1.0
  keywords:           [String],  // matched keywords from the message
  securityEscalated:  Boolean,   // true if category is Security
  createdAt:          Date       // auto-set on creation
}
```

---

## 🧠 Classification Approach

### Keyword Matching

The analyzer lowercases and scans the message against five category keyword lists (Billing, Technical, Account, Feature Request, Security). The category with the **most keyword hits** wins. If no keywords match, the ticket is classified as `"Other"`.

### Confidence Scoring Formula

```
confidence = min(matchedKeywords.length / max(totalCategoryKeywords × 0.4, 1), 1.0)
```

- **`matchedKeywords.length`**: how many keywords from the winning category were found
- **`totalCategoryKeywords × 0.4`**: 40% of total keywords is considered "full confidence" — this prevents requiring an unrealistic number of keyword hits
- **+0.15 bonus** if urgency keywords are detected (capped at 1.0)

### Priority Signal Logic

Priority is assigned by scanning signals in order **P0 → P1 → P2 → P3**. The first match wins. If nothing matches, the default is **P2**.

| Priority | Signal Examples                                       |
| -------- | ----------------------------------------------------- |
| P0       | outage, data loss, breach, all users affected, down   |
| P1       | not working, crash, broken, urgent, critical, blocked |
| P2       | slow, error, bug, timeout                             |
| P3       | suggest, feature, improvement, enhancement            |

---

## 🔒 Custom Rule — Security Escalation

**Any ticket classified as "Security" is automatically:**
- Forced to **P0** priority
- Marked as **urgent**
- Flagged with `securityEscalated: true`

### Rationale

Potential security breaches have a **wide blast radius** — they can compromise user data, violate compliance requirements, and cause reputational damage. No keyword count or confidence threshold should ever de-prioritize a security concern. By enforcing P0 + urgent for all security tickets:

- Human reviewers are guaranteed to see these tickets immediately
- The system errs on the side of caution (false positives are preferable to missed breaches)
- Security tickets bypass the normal priority heuristics entirely

---

## 🧪 Test Results

Sample Jest output from `npm test`:

```
 PASS  tests/analyzer.test.js
  analyzeTicket
    ✓ Billing message → category "Billing"
    ✓ Technical message → category "Technical"
    ✓ Account message → category "Account"
    ✓ Feature Request message → category "Feature Request"
    ✓ Urgency keyword → urgency true
    ✓ No urgency keyword → urgency false
    ✓ Security message → priority P0 and securityEscalated true
    ✓ Empty-ish message → category "Other" and low confidence
    ✓ Completely empty message → category "Other"
    ✓ Null/undefined message → category "Other"
    ✓ Confidence score is between 0 and 1
    ✓ Priority is one of P0/P1/P2/P3
    ✓ Return object has all expected keys
    ✓ Keywords array contains matched keywords
    ✓ Urgency boosts confidence by 0.15

Test Suites: 1 passed, 1 total
Tests:       15 passed, 15 total
```

---

## 💭 Reflection

### Design Decisions & Trade-offs

1. **Config-driven keywords**: All category keywords, urgency signals, and priority mappings live in `keywords.json`. This makes the system tunable by non-developers and supports easy A/B testing of different keyword sets.

2. **Pure analyzer function**: By keeping the analyzer free of side effects (no DB, no HTTP), it becomes trivially testable, composable, and portable. The same function could be reused in a CLI tool, a serverless function, or a batch pipeline.

3. **Layered architecture over simplicity**: While a single-file Express handler would work, the Controller → Service → Analyzer pattern scales better. Each layer has clear boundaries and can evolve independently.

4. **Security-first escalation**: Hardcoding the security escalation rule (rather than making it configurable) was intentional. Security is one area where "convenience" configuration could lead to dangerous de-prioritization.

### Limitations of Keyword Matching

- **No semantic understanding**: "My payment went through fine" would still match "payment" and classify as Billing, even though it's not a Billing issue.
- **No context awareness**: The analyzer treats all keywords equally regardless of negation, context, or sentence structure.
- **Language-specific**: Only works with English keywords. Multi-language support would require parallel keyword lists or a different approach.
- **Ambiguity handling**: If a message equally matches two categories, the first one found wins (dictionary ordering), which isn't always correct.

### What I Would Improve With More Time

1. **TF-IDF weighing**: Rather than treating every keyword equally, compute TF-IDF scores against a corpus of historical tickets. Rare keywords in a category become stronger signals.

2. **Feedback loop**: Let support agents correct misclassifications. Use these corrections to retrain keyword weights or adjust confidence thresholds automatically.

3. **ML classifier**: Train a lightweight model (Naive Bayes or fine-tuned transformer) on historical ticket data. Use keyword matching as a fallback/baseline, and ML as the primary classifier when confidence is high enough.

4. **Multi-label classification**: Some tickets span multiple categories (e.g., "I can't log in to see my invoice"). Support returning multiple categories with individual confidence scores.

5. **Rate limiting & auth**: Add API authentication and rate limiting to prevent abuse in production.

6. **Webhook/notification system**: Trigger Slack/email alerts for P0 tickets automatically.

---

## 📂 Project Structure

```
/
├── backend/
│   ├── src/
│   │   ├── config/keywords.json       # Keyword rules (categories, urgency, priorities)
│   │   ├── controllers/ticketController.js  # HTTP validation & response
│   │   ├── services/ticketService.js   # Business logic orchestration
│   │   ├── analyzer/analyzer.js        # Pure classification function
│   │   ├── models/Ticket.js            # Mongoose schema
│   │   ├── routes/ticketRoutes.js      # Express routes
│   │   └── app.js                      # Express app + MongoDB connection
│   ├── tests/analyzer.test.js          # Jest unit tests
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── TicketForm.jsx          # Submission form
│   │   │   ├── ResultPanel.jsx         # Analysis result display
│   │   │   └── TicketTable.jsx         # Recent tickets table
│   │   ├── App.jsx                     # Main component
│   │   └── main.jsx                    # React entry point
│   ├── Dockerfile
│   ├── vite.config.js
│   └── package.json
├── docker-compose.yml
└── README.md
```
