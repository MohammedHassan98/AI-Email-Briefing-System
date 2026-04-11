import { env } from '../../config/env';
import type { Briefing } from '../../shared/types/domain';
import { escapeHtml } from '../../shared/utils/html';

function buildMailto(command: string, studentId: number): string {
  const subject = encodeURIComponent(`Re: Student Briefing for Student ${studentId}`);
  const body = encodeURIComponent(`${command} ${studentId}`);
  return `mailto:${env.resendFrom}?subject=${subject}&body=${body}`;
}

function renderActionButton(label: string, command: string, studentId: number, color: string): string {
  const mailto = buildMailto(command, studentId);
  return `
    <a href="${mailto}" style="display:inline-block;padding:8px 16px;background:${color};color:#ffffff;text-decoration:none;border-radius:8px;font-size:13px;font-weight:600;margin-right:8px;margin-bottom:8px;">
      ${escapeHtml(label)}
    </a>
  `;
}

function renderBriefingCard(briefing: Briefing): string {
  return `
    <section style="border:1px solid #d0d7de;border-radius:16px;padding:20px;margin-bottom:16px;background:#ffffff;">
      <p style="margin:0 0 8px;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#57606a;">
        ${escapeHtml(briefing.riskLevel)} risk
      </p>
      <h2 style="margin:0 0 12px;font-size:20px;color:#0f172a;">${escapeHtml(briefing.studentName)}</h2>
      <p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:#334155;">
        ${escapeHtml(briefing.summary)}
      </p>
      <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#0f172a;">
        <strong>Recommended next step:</strong> ${escapeHtml(briefing.recommendedAction)}
      </p>
      <div style="margin-top:16px;border-top:1px solid #f1f5f9;padding-top:16px;">
        ${renderActionButton('Full Case', '1', briefing.id, '#0f172a')}
        ${renderActionButton('Log Call', 'CALL', briefing.id, '#2563eb')}
        ${renderActionButton('Referral', 'REF', briefing.id, '#7c3aed')}
        ${renderActionButton('Resolved', 'DONE', briefing.id, '#10b981')}
      </div>
    </section>
  `;
}

export function renderBriefingTemplate(briefings: Briefing[]): string {
  const cards = briefings.map((briefing) => renderBriefingCard(briefing)).join('');

  return `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Daily At-Risk Student Briefing</title>
      </head>
      <body style="margin:0;padding:32px;background:#f4f7fb;font-family:Arial,sans-serif;">
        <main style="max-width:720px;margin:0 auto;background:#f4f7fb;">
          <header style="margin-bottom:24px;">
            <p style="margin:0 0 8px;font-size:13px;letter-spacing:0.08em;text-transform:uppercase;color:#2563eb;">
              Daily advisor briefing
            </p>
            <h1 style="margin:0 0 12px;font-size:30px;color:#0f172a;">At-risk student summary</h1>
            <p style="margin:0;font-size:16px;line-height:1.6;color:#475569;">
              Review the students below and use the <strong>Quick Action</strong> buttons to log your progress instantly.
            </p>
          </header>
          ${cards}
        </main>
      </body>
    </html>
  `;
}
