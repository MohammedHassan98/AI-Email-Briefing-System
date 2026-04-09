import type { RequestHandler } from 'express';
import type qs from 'qs';

import { getAdvisorByEmail, logAdvisorAction } from '../modules/advisors/advisor.repository';
import { sendEmail } from '../modules/notifications/email.service';
import { buildConfirmationEmail, classifyReply } from '../modules/webhooks/reply-classifier.service';
import { HttpError } from '../shared/errors/http-error';
import type { ResendWebhookRouteLocals } from '../shared/types/http';
import { asyncHandler } from '../shared/utils/asyncHandler';
import { logger } from '../shared/utils/logger';

type HandleResendWebhookHandler = RequestHandler<
  Record<string, string>,
  unknown,
  unknown,
  qs.ParsedQs,
  ResendWebhookRouteLocals
>;

export const handleResendWebhook: HandleResendWebhookHandler =
  asyncHandler<HandleResendWebhookHandler>(async (_request, response) => {
    const advisor = await getAdvisorByEmail(response.locals.inboundReply.fromEmail);

    if (!advisor) {
      throw new HttpError(404, `No advisor record found for ${response.locals.inboundReply.fromEmail}`);
    }

    const parsedReply = await classifyReply(response.locals.inboundReply);

    await logAdvisorAction(advisor.id, parsedReply.command, parsedReply.studentId);

    const confirmationEmail = buildConfirmationEmail(parsedReply);

    await sendEmail({
      to: advisor.email,
      subject: confirmationEmail.subject,
      html: confirmationEmail.html,
      text: confirmationEmail.text,
    });

    logger.info(`Webhook processed: ${parsedReply.command} for advisor ${advisor.email}`, {
      command: parsedReply.command,
      studentId: parsedReply.studentId,
    });

    response.status(200).json({
      status: 'processed',
      advisorId: advisor.id,
      command: parsedReply.command,
      studentId: parsedReply.studentId ?? null,
    });
  });
