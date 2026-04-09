import { Router } from 'express';

import { runTestBriefing } from '../controllers/briefing.controller';
import { validateTestBriefingRequest } from './validators/briefing.validator';

export const briefingRouter = Router();

briefingRouter.get('/test-briefing', validateTestBriefingRequest, runTestBriefing);
