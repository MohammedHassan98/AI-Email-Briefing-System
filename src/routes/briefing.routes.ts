import { Router } from 'express';

import { runTestBriefing } from '../controllers/briefing.controller';
import {
  createRateLimitMiddleware,
  requireBriefingAdminToken,
} from './middleware/security.middleware';
import { validateTestBriefingRequest } from './validators/briefing.validator';

export const briefingRouter = Router();

const testBriefingRateLimit = createRateLimitMiddleware({
  key: 'test-briefing',
  windowMs: 60_000,
  max: 5,
  message: 'Too many manual briefing requests. Please try again in a minute.',
});

briefingRouter.get(
  '/test-briefing',
  testBriefingRateLimit,
  requireBriefingAdminToken,
  validateTestBriefingRequest,
  runTestBriefing,
);
