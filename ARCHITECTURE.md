# 🏗️ System Architecture: AI Email Briefing System

This document provides a deep dive into the technical design, architectural patterns, and engineering decisions behind the AI Email Briefing System.

## 1. Architectural Philosophy
The system follows a **Layered Modular Architecture** with a focus on **Dependency Inversion**. Instead of a monolithic structure, logic is encapsulated within feature-based modules (`src/modules`), ensuring that changes in one domain (e.g., Student records) don't disrupt another (e.g., AI Logic).

## 2. Core Components

### 🧠 AI Provider Abstraction (`src/modules/ai`)
The most critical design decision was the implementation of a provider-agnostic AI layer.
- **Service Interface**: All AI operations (Briefing Generation, Reply Interpretation) are defined by an abstract internal interface.
- **Provider Adapters**: Dedicated adapters for `Anthropic` (direct SDK) and `OpenRouter` (OpenAI-compatible) allow the system to pivot between models like Claude 3.5 Sonnet and Llama 3 with zero code changes in the business layer.

### 🔄 The Inbound Feedback Loop (`src/modules/webhooks`)
The system doesn't just send emails; it listens.
1. **Webhook Ingestion**: Resend sends an inbound email event to the `/webhook/resend` endpoint.
2. **Security Validation**: Custom middleware (`security.ts`) validates the Resend webhook signature using HMAC-SHA256 to prevent spoofing.
3. **NLP Interpretation**: The raw email text is passed to the AI Engine, which extracts the advisor's intent (e.g., "Set student status to called") and maps it to a structured database command.
4. **State Transition**: The `StudentRepository` updates the record, closing the loop.

### 🕓 Scheduling & Orchestration (`src/modules/briefings`)
- **Node-Cron**: Orchestrates daily runs.
- **Transaction Logging**: Every "Run" is logged in the `briefing_runs` table in Supabase, providing a full audit trail of what was sent and when.

## 3. Data Flow

```mermaid
sequenceDiagram
    participant C as Cron Job
    participant S as Briefing Service
    participant AI as AI Provider
    participant DB as Supabase
    participant R as Resend API
    participant A as Advisor

    C->>S: Trigger Daily Run
    S->>DB: Fetch At-Risk Students
    DB-->>S: Student Data
    S->>AI: Generate Contextual Briefings
    AI-->>S: Briefing Text & HTML
    S->>R: Send Transactional Emails
    R->>A: Delivery to Inbox
    A->>R: Reply with "CALL"
    R->>S: Inbound Webhook POST
    S->>AI: Interpret "CALL"
    AI-->>S: { action: 'LOG_CALL', studentId: 123 }
    S->>DB: Update Student Risk Status
```

## 4. Performance Optimization
The system is engineered for speed and responsiveness, particularly in handling data-intensive AI operations.

### ⚡ Database Performance
- **Partial Indexing**: Optimization via filtered indexes (e.g., `idx_students_advisor_at_risk`) ensures that queries only scan relevant "at-risk" records, significantly reducing I/O.
- **Resource Coercion**: A dedicated coercion layer (`coercion.ts`) ensures data type consistency from the database to the runtime, preventing expensive runtime type errors.
- **Asynchronous Parallelism**: Leveraging Node.js's event loop, the system manages multiple concurrent API requests to AI providers and email services without blocking the main thread.

### 🧠 AI Optimization
- **Prompt Engineering**: Highly optimized system prompts minimize token usage while maximizing reasoning quality.
- **Provider Switching**: The swappable provider logic allows the system to pivot to faster or more cost-effective models (e.g., GPT-4o-mini via OpenRouter) without downtime.

---

## 5. Scalability & Growth
The architecture is designed to grow from a single-advisor tool to an enterprise-level platform.

### 📈 Scalability Pillars
| Feature | Implementation | Growth Benefit |
| :--- | :--- | :--- |
| **Statelessness** | Components do not store local sessions. | Can be horizontally scaled across multiple containers/instances. |
| **Managed DB** | Powered by Supabase/PostgreSQL. | Automatic connection pooling and elastically scalable storage. |
| **Feature Isolation** | Domain-driven module structure. | Modules can be easily split into independent microservices if load increases. |

---

## 6. Multi-Layered Security
Security is baked into every layer of the application, from the networking level to the database schema.

### 🛡️ Application Security
- **Security Headers**: Deployment of industry-standard headers including **HSTS** (Strict-Transport-Security), **CSP** (Content-Security-Policy), and **X-Frame-Options: DENY**.
- **Admin Authentication**: Administrative endpoints are protected by Bearer Token authentication using **timing-safe comparisons** to prevent side-channel attacks.
- **Rate Limiting**: A custom token-bucket rate limiter tracks requests per IP, mitigating DDoS and brute-force attempts on sensitive endpoints.

### 📧 Webhook Integrity
- **Hashed Message Authentication (HMAC)**: Every inbound email reply from Resend is verified against a secret key using **HMAC-SHA256**. This ensures that no external actor can spoof student record updates.

### 💾 Database Security
- **Row Level Security (RLS)**: PostgreSQL RLS is enabled on all tables, ensuring data isolation even at the database connection level.
- **Strict Schema Constraints**: `CHECK` constraints and `UNIQUE` indexes provide a secondary layer of data integrity, preventing invalid states (e.g., invalid risk levels).

---

## 7. Operational Audit
- **Briefing Runs**: Every execution is logged with a status and `jsonb` metadata, allowing for detailed retrospective analysis of AI behavior and delivery success.
- **Security Logging**: Failed authentication attempts and rate-limit triggers are logged as security events for proactive monitoring.
