import type { RequestHandler } from 'express';

import { runBriefingForAdvisorId, runDailyBriefings } from '../modules/briefings/briefing.service';
import type { TestBriefingRouteLocals } from '../shared/types/http';
import { asyncHandler } from '../shared/utils/asyncHandler';

type RunTestBriefingHandler = RequestHandler<
  Record<string, string>,
  unknown,
  unknown,
  { advisorId?: string | string[] },
  TestBriefingRouteLocals
>;

export const runTestBriefing: RunTestBriefingHandler = asyncHandler<RunTestBriefingHandler>(
  async (_request, response) => {
    if (response.locals.advisorId !== undefined) {
      response.status(200).json(await runBriefingForAdvisorId(response.locals.advisorId));
      return;
    }

    response.status(200).json(await runDailyBriefings());
  },
);
