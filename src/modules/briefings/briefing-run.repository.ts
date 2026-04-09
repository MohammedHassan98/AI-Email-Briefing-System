import { env } from '../../config/env';
import { getSupabaseClient } from '../../lib/clients/supabase.client';
import { logger } from '../../shared/utils/logger';
import { throwIfError } from '../../shared/utils/error';

export async function logBriefingRun(
  advisorId: number,
  status: 'success' | 'failure',
  details: Record<string, unknown>,
): Promise<void> {
  logger.info(`Recording briefing run for advisor ${advisorId}: ${status}`);

  const { error } = await getSupabaseClient().from(env.tables.briefingRuns).insert({
    advisor_id: advisorId,
    status,
    details,
    created_at: new Date().toISOString(),
  });

  throwIfError(error, `Failed to log briefing run for advisor ${advisorId}`);
}
