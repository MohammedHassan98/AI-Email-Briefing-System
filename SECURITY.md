# Security Review

This project was reviewed against the [OWASP Top 10:2025](https://owasp.org/Top10/2025/).

## Current Coverage

| OWASP 2025 Category | Current status in this app |
| --- | --- |
| A01 Broken Access Control | `/test-briefing` now requires `BRIEFING_ADMIN_TOKEN`, and the inbound webhook now rejects unsigned requests. |
| A02 Security Misconfiguration | The app now disables `X-Powered-By`, adds secure HTTP headers, uses bounded body parsers, and fails closed when security secrets are missing. |
| A03 Software Supply Chain Failures | The repo now includes Dependabot and a GitHub Actions workflow that runs `npm audit --omit=dev` and `npm run build`. |
| A04 Injection | Supabase queries already use the client query builder, user-controlled HTML is escaped before email rendering, and inbound payload sizes are limited. |
| A05 Cryptographic Failures | Secrets stay in environment variables, webhook requests are verified with Resend/Svix signatures, and sensitive config is not committed to git. |
| A06 Insecure Design | The most dangerous manual/admin path is now explicitly protected and documented; this file records the security design assumptions. |
| A07 Identification and Authentication Failures | Admin access now requires a bearer-style token, and webhook authenticity is verified before any database write or email send. |
| A08 Software and Data Integrity Failures | Webhook integrity is verified cryptographically, AI output is shape-checked, and dependency checks are automated in CI. |
| A09 Security Logging and Alerting Failures | Invalid tokens, missing secrets, bad signatures, and rate-limit violations are now logged as structured security events. |
| A10 Mishandling of Exceptional Conditions | Internal errors are no longer echoed back to clients, malformed JSON is handled cleanly, and oversized payloads are rejected. |

## Remaining Recommendations

- Configure `BRIEFING_ADMIN_TOKEN` and `RESEND_WEBHOOK_SECRET` in every deployed environment before exposing the service.
- Route production logs to centralized monitoring so the structured security events trigger alerts instead of staying only in stdout.
- Treat advisor briefings as sensitive student data. If the email content can contain FERPA- or privacy-sensitive details, prefer a secure portal or minimize the summary text sent over email.
- Keep Supabase row-level security, database encryption, backups, and key rotation enabled in the platform configuration; those controls are outside this repository.
- Consider replacing the shared admin token with SSO or a private internal network path if more people or systems will trigger `/test-briefing`.
