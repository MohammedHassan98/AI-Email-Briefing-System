import { env } from '../../config/env';
import { getAdvisorById, getAllActiveAdvisors } from '../advisors/advisor.repository';
import { generateBriefings } from '../ai/claude.service';
import { getAtRiskStudentsByAdvisorId } from '../students/student.repository';
import { logBriefingRun } from './briefing-run.repository';
import { sendBriefingEmail } from './briefing-delivery.service';
import type { BriefingRunResult } from './briefing.types';

function buildBriefingSubject(): string {
  const date = new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeZone: env.schedule.timezone,
  }).format(new Date());

  return `Daily at-risk student briefing - ${date}`;
}

async function recordBriefingFailure(advisorId: number, error: unknown): Promise<string> {
  const message = error instanceof Error ? error.message : 'Unknown briefing error';

  try {
    await logBriefingRun(advisorId, 'failure', { error: message });
  } catch (loggingError) {
    const loggingMessage =
      loggingError instanceof Error ? loggingError.message : 'Unknown log failure';
    console.error(`Failed to record briefing failure for advisor ${advisorId}: ${loggingMessage}`);
  }

  return message;
}

export async function runBriefingForAdvisorId(advisorId: number): Promise<BriefingRunResult> {
  const advisor = await getAdvisorById(advisorId);

  if (!advisor) {
    throw new Error(`Advisor ${advisorId} was not found.`);
  }

  try {
    const students = await getAtRiskStudentsByAdvisorId(advisor.id);

    if (students.length === 0) {
      await logBriefingRun(advisor.id, 'success', {
        studentCount: 0,
        briefingCount: 0,
        outcome: 'No at-risk students for this advisor.',
      });

      return {
        advisorId: advisor.id,
        advisorEmail: advisor.email,
        status: 'skipped',
        studentCount: 0,
        briefingCount: 0,
      };
    }

    const briefings = await generateBriefings(students);
    const messageId = await sendBriefingEmail(advisor.email, briefings, buildBriefingSubject());

    await logBriefingRun(advisor.id, 'success', {
      studentCount: students.length,
      briefingCount: briefings.length,
      messageId,
    });

    return {
      advisorId: advisor.id,
      advisorEmail: advisor.email,
      status: 'sent',
      studentCount: students.length,
      briefingCount: briefings.length,
      messageId,
    };
  } catch (error) {
    return {
      advisorId: advisor.id,
      advisorEmail: advisor.email,
      status: 'failed',
      studentCount: 0,
      briefingCount: 0,
      error: await recordBriefingFailure(advisor.id, error),
    };
  }
}

export async function runDailyBriefings(): Promise<BriefingRunResult[]> {
  const advisors = await getAllActiveAdvisors();
  const results: BriefingRunResult[] = [];

  for (const advisor of advisors) {
    results.push(await runBriefingForAdvisorId(advisor.id));
  }

  return results;
}
