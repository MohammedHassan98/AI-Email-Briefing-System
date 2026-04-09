import type { RequestHandler } from 'express';

import { HttpError } from '../../shared/errors/http-error';
import type { TestBriefingRouteLocals } from '../../shared/types/http';

export const validateTestBriefingRequest: RequestHandler<
  Record<string, string>,
  unknown,
  unknown,
  { advisorId?: string | string[] },
  TestBriefingRouteLocals
> = (request, response, next) => {
  const { advisorId } = request.query;

  if (advisorId === undefined || advisorId === '') {
    response.locals.advisorId = undefined;
    next();
    return;
  }

  if (typeof advisorId !== 'string') {
    next(new HttpError(400, 'advisorId must be a single query parameter.'));
    return;
  }

  const parsedAdvisorId = Number(advisorId);

  if (!Number.isInteger(parsedAdvisorId) || parsedAdvisorId <= 0) {
    next(new HttpError(400, 'advisorId must be a positive whole number.'));
    return;
  }

  response.locals.advisorId = parsedAdvisorId;
  next();
};
