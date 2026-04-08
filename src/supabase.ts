import { createClient, SupabaseClient } from '@supabase/supabase-js';

import type { Advisor, Student } from './types';

type DatabaseRow = Record<string, unknown>;

const TABLES = {
  students: process.env.SUPABASE_STUDENTS_TABLE ?? 'students',
  advisors: process.env.SUPABASE_ADVISORS_TABLE ?? 'advisors',
  advisorActions: process.env.SUPABASE_ADVISOR_ACTIONS_TABLE ?? 'advisor_actions',
  briefingRuns: process.env.SUPABASE_BRIEFING_RUNS_TABLE ?? 'briefing_runs',
};

let cachedClient: SupabaseClient | null = null;

function getRequiredEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function getSupabaseClient(): SupabaseClient {
  if (!cachedClient) {
    cachedClient = createClient(getRequiredEnv('SUPABASE_URL'), getRequiredEnv('SUPABASE_KEY'), {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }

  return cachedClient;
}

function asNumber(value: unknown): number {
  return typeof value === 'number' ? value : Number(value ?? 0);
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : String(value ?? '');
}

function asNullableString(value: unknown): string | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  return asString(value);
}

function asBoolean(value: unknown): boolean {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'number') {
    return value === 1;
  }

  return value === 'true' || value === '1';
}

function assertNoError(error: { message: string } | null, context: string) {
  if (error) {
    throw new Error(`${context}: ${error.message}`);
  }
}

function mapStudent(row: DatabaseRow): Student {
  return {
    id: asNumber(row.id),
    advisorId: asNumber(row.advisor_id),
    firstName: asString(row.first_name),
    lastName: asString(row.last_name),
    email: asNullableString(row.email),
    riskLevel: asString(row.risk_level),
    riskReason: asNullableString(row.risk_reason),
    lastActivityAt: asNullableString(row.last_activity_at),
    notes: asNullableString(row.notes),
  };
}

function mapAdvisor(row: DatabaseRow): Advisor {
  return {
    id: asNumber(row.id),
    name: asString(row.name),
    email: asString(row.email),
    isActive: asBoolean(row.is_active),
    timezone: asNullableString(row.timezone),
  };
}

export async function getAtRiskStudents(advisorId: number): Promise<Student[]> {
  const { data, error } = await getSupabaseClient()
    .from(TABLES.students)
    .select('id, advisor_id, first_name, last_name, email, risk_level, risk_reason, last_activity_at, notes')
    .eq('advisor_id', advisorId)
    .eq('is_at_risk', true)
    .order('risk_level', { ascending: false })
    .order('last_name', { ascending: true });

  assertNoError(error, `Failed to fetch at-risk students for advisor ${advisorId}`);

  return (data ?? []).map((row) => mapStudent(row as DatabaseRow));
}

export async function getAllAdvisors(): Promise<Advisor[]> {
  const { data, error } = await getSupabaseClient()
    .from(TABLES.advisors)
    .select('id, name, email, is_active, timezone')
    .eq('is_active', true)
    .order('name', { ascending: true });

  assertNoError(error, 'Failed to fetch advisors');

  return (data ?? []).map((row) => mapAdvisor(row as DatabaseRow));
}

export async function getAdvisorByEmail(email: string): Promise<Advisor | null> {
  const { data, error } = await getSupabaseClient()
    .from(TABLES.advisors)
    .select('id, name, email, is_active, timezone')
    .ilike('email', email.trim())
    .limit(1)
    .maybeSingle();

  assertNoError(error, `Failed to fetch advisor with email ${email}`);

  return data ? mapAdvisor(data as DatabaseRow) : null;
}

export async function getAdvisorById(advisorId: number): Promise<Advisor | null> {
  const { data, error } = await getSupabaseClient()
    .from(TABLES.advisors)
    .select('id, name, email, is_active, timezone')
    .eq('id', advisorId)
    .limit(1)
    .maybeSingle();

  assertNoError(error, `Failed to fetch advisor ${advisorId}`);

  return data ? mapAdvisor(data as DatabaseRow) : null;
}

export async function logAdvisorAction(
  advisorId: number,
  action: string,
  studentId?: number,
): Promise<void> {
  const { error } = await getSupabaseClient().from(TABLES.advisorActions).insert({
    advisor_id: advisorId,
    action,
    student_id: studentId ?? null,
    created_at: new Date().toISOString(),
  });

  assertNoError(error, `Failed to log advisor action "${action}"`);
}

export async function logBriefingRun(
  advisorId: number,
  status: 'success' | 'failure',
  details: Record<string, unknown>,
): Promise<void> {
  const { error } = await getSupabaseClient().from(TABLES.briefingRuns).insert({
    advisor_id: advisorId,
    status,
    details,
    created_at: new Date().toISOString(),
  });

  assertNoError(error, `Failed to log briefing run for advisor ${advisorId}`);
}
