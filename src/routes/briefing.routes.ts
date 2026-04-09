import { Router } from 'express';

import { HttpError } from '../shared/errors/http-error';
import { asyncHandler } from '../shared/utils/async-handler';
import { runBriefingForAdvisorId, runDailyBriefings } from '../modules/briefings/briefing.service';

function parseAdvisorId(value: unknown): number | undefined {
  if (typeof value !== 'string' || value.length === 0) {
    return undefined;
  }

  const advisorId = Number(value);

  if (Number.isNaN(advisorId)) {
    throw new HttpError(400, 'advisorId must be a valid number.');
  }

  return advisorId;
}

export const briefingRouter = Router();

briefingRouter.get(
  '/test-briefing',
  asyncHandler(async (request, response) => {
    const advisorId = parseAdvisorId(request.query.advisorId);

    if (advisorId !== undefined) {
      response.status(200).json(await runBriefingForAdvisorId(advisorId));
      return;
    }

    response.status(200).json(await runDailyBriefings());
  }),
);
