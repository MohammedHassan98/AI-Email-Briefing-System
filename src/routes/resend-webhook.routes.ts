import { Router } from 'express';
import { HttpError } from '../shared/errors/http-error';
import { asyncHandler } from '../shared/utils/async-handler';
import { buildConfirmationEmail, classifyReply, normalizeInboundReply } from '../modules/webhooks/reply-classifier.service';
import { getAdvisorByEmail, logAdvisorAction } from '../modules/advisors/advisor.repository';
import { sendEmail } from '../modules/notifications/email.service';


export const resendWebhookRouter = Router();

resendWebhookRouter.post(
  '/resend',
  asyncHandler(async (request, response) => {
    const inboundReply = normalizeInboundReply(request.body);
    const advisor = await getAdvisorByEmail(inboundReply.fromEmail);

    if (!advisor) {
      throw new HttpError(404, `No advisor record found for ${inboundReply.fromEmail}`);
    }

    const parsedReply = await classifyReply(inboundReply);

    await logAdvisorAction(advisor.id, parsedReply.command, parsedReply.studentId);

    const confirmationEmail = buildConfirmationEmail(parsedReply);

    await sendEmail({
      to: advisor.email,
      subject: confirmationEmail.subject,
      html: confirmationEmail.html,
      text: confirmationEmail.text,
    });

    response.status(200).json({
      status: 'processed',
      advisorId: advisor.id,
      command: parsedReply.command,
      studentId: parsedReply.studentId ?? null,
    });
  }),
);
