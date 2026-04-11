# 🤖 AI Email Briefing System

[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](https://opensource.org/licenses/ISC)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D20.0.0-brightgreen.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg)](https://www.typescriptlang.org/)

An intelligent automation service that empowers academic advisors by providing daily AI-generated briefings on at-risk students. The system analyzes student performance, drafts personalized advisor-ready briefings, and handles interactive email replies.

---

## 🌟 Key Features

-   **🔍 Intelligent Insights**: Uses Claude (Anthropic) or OpenRouter (GPT/Llama/etc.) to analyze student risk factors.
-   **📧 Automated Briefings**: Sends summarized, actionable emails to advisors via **Resend**.
-   **🕒 Smart Scheduling**: Configurable daily cron jobs (default: 7:45 AM CT).
-   **⚡ Interactive Webhooks**: Handles email replies (e.g., "CALL", "DONE") to update student records via inbound webhooks.
-   **💾 Supabase Integration**: Robust data management for students, advisors, and briefing history.
-   **🏗️ Production Ready**: Comprehensive logging, secure middleware, and Railway-ready deployment.

---

## 🏗️ Architecture

```mermaid
graph TD
    subgraph "External Sources"
        DB[(Supabase DB)]
    end

    subgraph "AI Email Briefing Core"
        Cron[Cron Job / Manual Trigger] --> Sync[Record Fetcher]
        Sync --> AI[AI Analysis Module]
        AI --> Mail[Email Composer]
    end

    subgraph "AI Providers"
        AI_Ant[Anthropic Claude]
        AI_OR[OpenRouter]
    end

    subgraph "Delivery & Interaction"
        Resend[Resend API]
        Advisor[Academic Advisor]
        Web[Webhook Handler]
    end

    Sync -- Fetch Students --> DB
    AI -- Classify Risk --> AI_Ant
    AI -- Classify Risk --> AI_OR
    Mail -- Send Briefing --> Resend
    Resend -- Inbound Email --> Advisor
    Advisor -- Reply Command --> Web
    Web -- Update Status --> DB
```

---

## 🛠️ Tech Stack

-   **Backend**: [Node.js](https://nodejs.org/) + [Express](https://expressjs.com/)
-   **Language**: [TypeScript](https://www.typescriptlang.org/)
-   **Database**: [Supabase](https://supabase.com/) (PostgreSQL)
-   **AI Providers**: [Anthropic](https://www.anthropic.com/) & [OpenRouter](https://openrouter.ai/)
-   **Email Service**: [Resend](https://resend.com/)
-   **Infrastructure**: [Railway](https://railway.app/)

---

## 🚀 Getting Started

### Prerequisites

-   Node.js >= 20.x
-   A Supabase project
-   API keys for Resend and an AI provider (Anthropic or OpenRouter)

### Installation

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/your-username/ai-email-briefing-system.git
    cd ai-email-briefing-system
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Configure Environment**:
    ```bash
    cp .env.example .env
    ```
    Open `.env` and fill in your credentials.

4.  **Launch Development Server**:
    ```bash
    npm run dev
    ```

---

## ⚙️ Configuration

| Variable | Description | Default |
| :--- | :--- | :--- |
| `SUPABASE_URL` | Your Supabase project URL | (Required) |
| `SUPABASE_KEY` | Supabase Service Role Key | (Required) |
| `AI_PROVIDER` | `anthropic` or `openrouter` | `anthropic` |
| `RESEND_API_KEY` | Resend API Key for sending emails | (Required) |
| `RESEND_FROM` | Verified sender email address | (Required) |
| `BRIEFING_ADMIN_TOKEN` | Bearer token for protected endpoints | (Required) |
| `LOG_LEVEL` | Logging verbosity (`debug`, `info`, `warn`, `error`) | `info` |

> [!TIP]
> Use `AI_PROVIDER=openrouter` to test with various models (e.g., GPT-4o, Llama 3) without needing multiple direct subscriptions.

---

## 📊 Database Schema

The system expects the following tables in your Supabase instance:

-   **`students`**: Core records including `risk_level`, `risk_reason`, and `advisor_id`.
-   **`advisors`**: Name, email, and active status.
-   **`advisor_actions`**: Logs interaction history (calls made, follow-ups completed).
-   **`briefing_runs`**: Records each briefing execution for auditing.

---

## 🔌 API Endpoints

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Service health status | No |
| `GET` | `/test-briefing` | Manually trigger briefings | Yes (Admin Token) |
| `POST` | `/webhook/resend` | Inbound email handler | Yes (HMAC Signature) |

### Triggering a Test Briefing
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
     "http://localhost:3000/test-briefing?advisorId=123"
```

---

## 🚢 Deployment (Railway)

1.  Connect your GitHub repository to [Railway](https://railway.app/).
2.  Add environment variables from your `.env` to the Railway Dashboard.
3.  The system will automatically use the following commands:
    -   **Build**: `npm run build`
    -   **Start**: `npm run start`

---

## 📄 License

This project is licensed under the [ISC License](LICENSE).

---

Developed with ❤️ by [MohammedHassan98](mailto:mohammedhassanedofficial@gmail.com)
