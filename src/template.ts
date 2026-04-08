import type { Briefing } from './types';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function renderBriefingTemplate(briefings: Briefing[]): string {
  const cards = briefings
    .map(
      (briefing) => `
        <section style="border:1px solid #d0d7de;border-radius:16px;padding:20px;margin-bottom:16px;background:#ffffff;">
          <p style="margin:0 0 8px;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#57606a;">
            ${escapeHtml(briefing.riskLevel)} risk
          </p>
          <h2 style="margin:0 0 12px;font-size:20px;color:#0f172a;">${escapeHtml(briefing.studentName)}</h2>
          <p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:#334155;">
            ${escapeHtml(briefing.summary)}
          </p>
          <p style="margin:0;font-size:14px;line-height:1.6;color:#0f172a;">
            <strong>Recommended next step:</strong> ${escapeHtml(briefing.recommendedAction)}
          </p>
        </section>
      `,
    )
    .join('');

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
              Review the students below and reply with quick commands like CALL, REF, DONE, 1, 2, or 3.
            </p>
          </header>
          ${cards}
        </main>
      </body>
    </html>
  `;
}
