import type { RequestHandler } from 'express';
import type qs from 'qs';

import { getAdvisorByEmail, logAdvisorAction } from '../modules/advisors/advisor.repository';
import { generateFullBriefing, interpretAdvisorReply } from '../modules/ai/ai.service';
import { sendEmail } from '../modules/notifications/email.service';
import { getStudentById, updateStudentRiskStatus } from '../modules/students/student.repository';
import { classifyReply } from '../modules/webhooks/reply-classifier.service';
import {
  WebhookEmailResponse,
  buildAiInterpretationEmail,
  buildCallConfirmation,
  buildFullBriefingEmail,
  buildReferralList,
  buildResolutionConfirmation,
} from '../modules/webhooks/webhook-response.service';
import { HttpError } from '../shared/errors/http-error';
import type { InterpretedReply } from '../shared/types/domain';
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

    const { text, subject } = response.locals.inboundReply;

    try {
      const parsedReply = await classifyReply(response.locals.inboundReply);

      // 1. Perform Side Effects
      if (parsedReply.studentId) {
        if (parsedReply.command === 'DONE') {
          await updateStudentRiskStatus(parsedReply.studentId, false);
        }
        // Log every action to advisor_actions
        await logAdvisorAction(advisor.id, parsedReply.command, parsedReply.studentId);
      }

      // 2. Build Response Email
      let emailResponse: WebhookEmailResponse;
      const student = parsedReply.studentId ? await getStudentById(parsedReply.studentId) : null;

      switch (parsedReply.command) {
        case '1':
        case '2':
        case '3':
          if (student) {
            const briefing = await generateFullBriefing(student);
            emailResponse = buildFullBriefingEmail(student, briefing);
          } else {
            emailResponse = buildAiInterpretationEmail('Command received, but no student ID was identified to provide a briefing.');
          }
          break;

        case 'CALL':
          emailResponse = student 
            ? buildCallConfirmation(student)
            : buildAiInterpretationEmail('Call action logged, but no specific student was identified.');
          break;

        case 'REF':
          emailResponse = student
            ? buildReferralList(student)
            : buildAiInterpretationEmail('Referral request received, but no specific student was identified.');
          break;

        case 'DONE':
          emailResponse = student
            ? buildResolutionConfirmation(student)
            : buildAiInterpretationEmail('Student marked as resolved, but no specific student was identified.');
          break;

        default:
          // FALLBACK: AI interpretation for "OTHER" or anything else
          const aiResponse = await interpretAdvisorReply(text, subject);
          emailResponse = buildAiInterpretationEmail(aiResponse.note || 'Request received and logged.');
          break;
      }

      // 3. Send Email
      await sendEmail({
        to: advisor.email,
        subject: emailResponse.subject,
        html: emailResponse.html,
        text: emailResponse.text,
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
    } catch (error) {
      logger.error('Gracefully handling service failure in webhook controller', { error });

      const fallbackEmail = buildAiInterpretationEmail(
        'We received your reply, but our AI assistant is currently unavailable to process the request. Your action was logged where possible, and we will review it shortly.'
      );

      await sendEmail({
        to: advisor.email,
        subject: fallbackEmail.subject,
        html: fallbackEmail.html,
        text: fallbackEmail.text,
      });

      response.status(200).json({
        status: 'processed_with_fallback',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });
