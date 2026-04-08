import type { Briefing } from '../../shared/types/domain';
import { sendEmail } from '../notifications/email.service';
import { renderBriefingTemplate } from './briefing.template';

function renderPlainTextBriefing(briefing: Briefing): string {
  return `${briefing.studentName} (${briefing.riskLevel}): ${briefing.summary} Next step: ${briefing.recommendedAction}`;
}

export async function sendBriefingEmail(
  recipientEmail: string,
  briefings: Briefing[],
  subject = 'Daily at-risk student briefing',
): Promise<string> {
  return sendEmail({
    to: recipientEmail,
    subject,
    html: renderBriefingTemplate(briefings),
    text: briefings.map((briefing) => renderPlainTextBriefing(briefing)).join('\n\n'),
  });
}
