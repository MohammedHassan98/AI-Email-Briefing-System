import { env } from '../../config/env';
import { Briefing, InterpretedReply, Student } from '../../shared/types/domain';
import { logger } from '../../shared/utils/logger';
import * as anthropicService from './anthropic.service';
import * as openrouterService from './openrouter.service';

export async function generateBriefings(students: Student[]): Promise<Briefing[]> {
  const provider = env.aiProvider;

  logger.debug(`Routing generateBriefings to AI provider: ${provider}`);

  switch (provider) {
    case 'openrouter':
      return openrouterService.generateBriefings(students);
    case 'anthropic':
    default:
      return anthropicService.generateBriefings(students);
  }
}

export async function interpretAdvisorReply(
  text: string,
  subject = '',
): Promise<InterpretedReply> {
  const provider = env.aiProvider;

  logger.debug(`Routing interpretAdvisorReply to AI provider: ${provider}`);

  switch (provider) {
    case 'openrouter':
      return openrouterService.interpretAdvisorReply(text, subject);
    case 'anthropic':
    default:
      return anthropicService.interpretAdvisorReply(text, subject);
  }
}

export async function generateFullBriefing(student: Student): Promise<string> {
  const provider = env.aiProvider;

  logger.debug(`Routing generateFullBriefing to AI provider: ${provider}`);

  switch (provider) {
    case 'openrouter':
      return openrouterService.generateFullBriefing(student);
    case 'anthropic':
    default:
      return anthropicService.generateFullBriefing(student);
  }
}
