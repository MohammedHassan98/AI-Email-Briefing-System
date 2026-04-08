import cron, { ScheduledTask } from 'node-cron';

import { generateBriefing } from './claude';
import { sendBriefingEmail } from './email';
import {
  getAdvisorById,
  getAllAdvisors,
  getAtRiskStudents,
  logBriefingRun,
} from './supabase';

const DAILY_BRIEFING_SCHEDULE = '45 7 * * *';
const CENTRAL_TIMEZONE = 'America/Chicago';

export interface BriefingRunResult {
  advisorId: number;
  advisorEmail: string;
  status: 'sent' | 'skipped' | 'failed';
  studentCount: number;
  briefingCount: number;
  messageId?: string;
  error?: string;
}

let scheduledTask: ScheduledTask | null = null;

function buildSubject(): string {
  const date = new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeZone: CENTRAL_TIMEZONE,
  }).format(new Date());

  return `Daily at-risk student briefing - ${date}`;
}

async function recordFailure(advisorId: number, error: unknown) {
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
    const students = await getAtRiskStudents(advisor.id);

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

    const briefings = await generateBriefing(students);
    const messageId = await sendBriefingEmail(advisor.email, briefings, buildSubject());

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
      error: await recordFailure(advisor.id, error),
    };
  }
}

export async function runDailyBriefings(): Promise<BriefingRunResult[]> {
  const advisors = await getAllAdvisors();
  const results: BriefingRunResult[] = [];

  for (const advisor of advisors) {
    results.push(await runBriefingForAdvisorId(advisor.id));
  }

  return results;
}

export function startBriefingCron(): ScheduledTask {
  if (!scheduledTask) {
    scheduledTask = cron.schedule(
      DAILY_BRIEFING_SCHEDULE,
      () => {
        void runDailyBriefings().catch((error: unknown) => {
          const message = error instanceof Error ? error.message : 'Unknown cron failure';
          console.error(`Daily briefing job failed: ${message}`);
        });
      },
      {
        timezone: CENTRAL_TIMEZONE,
      },
    );
  }

  return scheduledTask;
}
