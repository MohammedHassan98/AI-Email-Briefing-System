import { env } from '../../config/env';
import { getSupabaseClient } from '../../lib/clients/supabase.client';
import type { Student } from '../../shared/types/domain';
import {
  JsonRecord,
  toNullableStringValue,
  toNumberValue,
  toStringValue,
} from '../../shared/utils/coercion';
import { logger } from '../../shared/utils/logger';
import { throwIfError } from '../../shared/utils/error';

const STUDENT_SELECT =
  'id, advisor_id, first_name, last_name, email, risk_level, risk_reason, last_activity_at, notes';

function mapStudent(row: JsonRecord): Student {
  return {
    id: toNumberValue(row.id),
    advisorId: toNumberValue(row.advisor_id),
    firstName: toStringValue(row.first_name),
    lastName: toStringValue(row.last_name),
    email: toNullableStringValue(row.email),
    riskLevel: toStringValue(row.risk_level),
    riskReason: toNullableStringValue(row.risk_reason),
    lastActivityAt: toNullableStringValue(row.last_activity_at),
    notes: toNullableStringValue(row.notes),
  };
}

export async function getAtRiskStudentsByAdvisorId(advisorId: number): Promise<Student[]> {
  logger.debug(`Fetching at-risk students for advisor ${advisorId}`);

  const { data, error } = await getSupabaseClient()
    .from(env.tables.students)
    .select(STUDENT_SELECT)
    .eq('advisor_id', advisorId)
    .eq('is_at_risk', true)
    .order('risk_level', { ascending: false })
    .order('last_name', { ascending: true });

  if (data) {
    logger.debug(`Fetched ${data.length} at-risk students for advisor ${advisorId}`);
  }

  throwIfError(error, `Failed to fetch at-risk students for advisor ${advisorId}`);

  return (data ?? []).map((row) => mapStudent(row as JsonRecord));
}

export async function getStudentById(id: number): Promise<Student | null> {
  logger.debug(`Fetching student ${id}`);

  const { data, error } = await getSupabaseClient()
    .from(env.tables.students)
    .select(STUDENT_SELECT)
    .eq('id', id)
    .maybeSingle();

  if (data) {
    logger.debug(`Student found: ${data.first_name} ${data.last_name} (ID: ${data.id})`);
  }

  throwIfError(error, `Failed to fetch student ${id}`);

  return data ? mapStudent(data as JsonRecord) : null;
}

export async function updateStudentRiskStatus(id: number, isAtRisk: boolean): Promise<void> {
  logger.info(`Updating student ${id} risk status to: ${isAtRisk}`);

  const { error } = await getSupabaseClient()
    .from(env.tables.students)
    .update({ is_at_risk: isAtRisk })
    .eq('id', id);

  throwIfError(error, `Failed to update risk status for student ${id}`);
}
