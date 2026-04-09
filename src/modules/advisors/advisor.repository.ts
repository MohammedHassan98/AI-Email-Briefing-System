import { env } from '../../config/env';
import { getSupabaseClient } from '../../lib/clients/supabase.client';
import type { Advisor, AdvisorCommand } from '../../shared/types/domain';
import {
  JsonRecord,
  toBooleanValue,
  toNullableStringValue,
  toNumberValue,
  toStringValue,
} from '../../shared/utils/coercion';
import { logger } from '../../shared/utils/logger';
import { throwIfError } from '../../shared/utils/error';

const ADVISOR_SELECT = 'id, name, email, is_active, timezone';

function mapAdvisor(row: JsonRecord): Advisor {
  return {
    id: toNumberValue(row.id),
    name: toStringValue(row.name),
    email: toStringValue(row.email),
    isActive: toBooleanValue(row.is_active),
    timezone: toNullableStringValue(row.timezone),
  };
}

async function findAdvisor(
  criteria: { by: 'id'; value: number } | { by: 'email'; value: string },
): Promise<Advisor | null> {
  let query = getSupabaseClient()
    .from(env.tables.advisors)
    .select(ADVISOR_SELECT)
    .limit(1);

  logger.debug(`Fetching advisor ${criteria.by === 'id' ? criteria.value : criteria.value.trim()}`);

  query =
    criteria.by === 'id'
      ? query.eq('id', criteria.value)
      : query.ilike('email', criteria.value.trim());

  const { data, error } = await query.maybeSingle();

  if (data) {
    logger.debug(`Advisor found: ${data.name} (ID: ${data.id})`);
  } else if (!error) {
    logger.debug(`Advisor not found with ${criteria.by}: ${criteria.value}`);
  }

  throwIfError(
    error,
    criteria.by === 'id'
      ? `Failed to fetch advisor ${criteria.value}`
      : `Failed to fetch advisor with email ${criteria.value}`,
  );

  return data ? mapAdvisor(data as JsonRecord) : null;
}

export async function getAllActiveAdvisors(): Promise<Advisor[]> {
  logger.debug('Fetching all active advisors');

  const { data, error } = await getSupabaseClient()
    .from(env.tables.advisors)
    .select(ADVISOR_SELECT)
    .eq('is_active', true)
    .order('name', { ascending: true });

  if (data) {
    logger.debug(`Fetched ${data.length} active advisors`);
  }

  throwIfError(error, 'Failed to fetch advisors');

  return (data ?? []).map((row) => mapAdvisor(row as JsonRecord));
}

export async function getAdvisorById(advisorId: number): Promise<Advisor | null> {
  return findAdvisor({ by: 'id', value: advisorId });
}

export async function getAdvisorByEmail(email: string): Promise<Advisor | null> {
  return findAdvisor({ by: 'email', value: email });
}

export async function logAdvisorAction(
  advisorId: number,
  action: AdvisorCommand,
  studentId?: number,
): Promise<void> {
  logger.info(`Logging advisor action: ${action} for advisor ${advisorId}${studentId ? ` (student ${studentId})` : ''}`);

  const { error } = await getSupabaseClient().from(env.tables.advisorActions).insert({
    advisor_id: advisorId,
    action,
    student_id: studentId ?? null,
    created_at: new Date().toISOString(),
  });

  throwIfError(error, `Failed to log advisor action "${action}"`);
}
