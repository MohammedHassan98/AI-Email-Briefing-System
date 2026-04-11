import 'dotenv/config';

const DEFAULT_PORT = 3000;
const DEFAULT_CLAUDE_MODEL = 'claude-opus-4-6';
const DEFAULT_BRIEFING_SCHEDULE = '45 7 * * *';
const DEFAULT_BRIEFING_TIMEZONE = 'America/Chicago';

function parsePort(value: string | undefined): number {
  const parsed = Number(value ?? DEFAULT_PORT);
  return Number.isNaN(parsed) ? DEFAULT_PORT : parsed;
}

export function getRequiredEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

export const env = {
  port: parsePort(process.env.PORT),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  logLevel: (process.env.LOG_LEVEL?.toLowerCase() ?? 'info') as 'debug' | 'info' | 'warn' | 'error',
  aiProvider: (process.env.AI_PROVIDER?.toLowerCase() ?? 'anthropic') as 'anthropic' | 'openrouter',
  claudeModel: process.env.CLAUDE_MODEL ?? DEFAULT_CLAUDE_MODEL,
  openrouterModel: process.env.OPENROUTER_MODEL ?? 'openrouter/free',
  schedule: {
    dailyBriefing: DEFAULT_BRIEFING_SCHEDULE,
    timezone: DEFAULT_BRIEFING_TIMEZONE,
  },
  tables: {
    students: process.env.SUPABASE_STUDENTS_TABLE ?? 'students',
    advisors: process.env.SUPABASE_ADVISORS_TABLE ?? 'advisors',
    advisorActions: process.env.SUPABASE_ADVISOR_ACTIONS_TABLE ?? 'advisor_actions',
    briefingRuns: process.env.SUPABASE_BRIEFING_RUNS_TABLE ?? 'briefing_runs',
  },
  resendFrom: process.env.RESEND_FROM || 'onboarding@resend.dev',
} as const;
