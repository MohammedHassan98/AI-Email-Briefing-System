# 🤖 AI Email Briefing System

![Banner](assets/banner.png)

> **Proprietary Software Notice**: This repository is a showcase of engineering excellence and intellectual property. It is provided for professional evaluation and demonstration purposes. Cloning, forking, or commercial redistribution is strictly prohibited under the project's [license](LICENSE.md).

---

## 🌟 Project Overview

The **AI Email Briefing System** is a sophisticated automation engine designed to bridge the gap between data-rich CRM environments and actionable professional communication. It empowers academic advisors by delivering daily, AI-synthesized briefings on "at-risk" students, enabling rapid intervention through an interactive, command-based email loop.

This project demonstrates a production-grade implementation of AI orchestration, event-driven architecture, and secure webhook integrations.

---

## 🏗️ Architectural Excellence

The system is built on a modular, provider-agnostic architecture that ensures scalability and long-term maintainability.

### 🧩 Key Engineering Highlights
- **AI Abstraction Layer**: A unified interface supporting multiple LLM providers (Anthropic Claude & OpenRouter). Switching models is a single environment variable change away.
- **Event-Driven Interactions**: Inbound email processing via Resend webhooks, featuring NLP-driven command interpretation to update database state without leaving the inbox.
- **Robust Reliability**: Comprehensive logging via a custom Winston-based logger, unified error handling middleware, and transaction-safe repository patterns.
- **Security-First Design**: Webhook HMAC signature validation, admin-level token authentication, and strict environment isolation.

```mermaid
graph TD
    subgraph "Data Persistence"
        DB[(Supabase PostgreSQL)]
    end

    subgraph "Core Orchestration"
        Cron[Cron Scheduler] --> Sync[Data Synchronizer]
        Sync --> AI[AI Reasoning Engine]
        AI --> Mail[Dynamic Email Composer]
    end

    subgraph "Intelligence Providers"
        AI_Ant[Anthropic Claude]
        AI_OR[OpenRouter / Multi-Model]
    end

    subgraph "Communication Loop"
        Resend[Resend API]
        Advisor[Academic Advisor]
        Web[Webhook Controller]
    end

    Sync -- Contextual Fetch --> DB
    AI -- Deep Analysis --> AI_Ant
    AI -- Multi-Model Logic --> AI_OR
    Mail -- Transactional Send --> Resend
    Resend -- Delivery --> Advisor
    Advisor -- Interactive Reply --> Web
    Web -- NLP Update --> DB
```

---

## 📧 Universal Email Compatibility

The system is architected to be fully agnostic of the advisor's email provider. Whether using **Gmail, Outlook, Apple Mail, or Yahoo**, the interaction loop remains seamless:

- **Intelligent Thread Stripping**: Custom regex patterns isolate the advisor's actual reply from noisy email signatures and quoted headers.
- **NLP Resilience**: AI-driven interpretation ensures that commands are recognized even if the email client adds non-standard formatting or characters.
- **Transactional Reliability**: Leveraging Resend's global infrastructure for high deliverability and secure inbound webhook processing across all major ESPs.

---

## 🛠️ Tech Stack

- **Runtime**: Node.js (v20+)
- **Language**: TypeScript (Strict Mode)
- **Framework**: Express.js
- **Intelligence**: Claude 3.5 Sonnet / OpenRouter API
- **Persistence**: Supabase (PostgreSQL)
- **Communication**: Resend (Transactional & Inbound)
- **Task Management**: Node-Cron
- **Infrastructure**: Railway / Docker

---

## ⚙️ Engineering Specs & Configuration

*Note: For full technical details and component breakdowns, see [ARCHITECTURE.md](ARCHITECTURE.md).*

### Core System Variables
| Variable | Purpose | Security |
| :--- | :--- | :--- |
| `AI_PROVIDER` | Toggles between LLM backends | System |
| `RESEND_API_KEY` | Transactional email authorization | Secret |
| `BRIEFING_ADMIN_TOKEN` | Bearer token for protected triggers | Secret |
| `SUPABASE_KEY` | Service-role database access | Secret |

---

## 📄 Licensing & Permissions

This project is **not open source**. All rights are reserved by the author. Licensing for commercial use or integration into existing systems is available upon request.

- **Viewing**: Permitted for evaluation.
- **Cloning/Forking**: Expressly prohibited.
- **Usage**: Unauthorized.

---

### Developed with precision by [Mohammed Hassan](mailto:mohammedhassanedofficial@gmail.com)
Check more of my work on [LinkedIn](https://www.linkedin.com/in/mohammedhassanhashem/) or my [Portfolio](https://github.com/MohammedHassan98).
