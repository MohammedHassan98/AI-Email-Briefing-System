export interface Student {
  id: number;
  advisorId: number;
  firstName: string;
  lastName: string;
  email: string | null;
  riskLevel: string;
  riskReason: string | null;
  lastActivityAt: string | null;
  notes: string | null;
}

export interface Advisor {
  id: number;
  name: string;
  email: string;
  isActive: boolean;
  timezone: string | null;
}

export interface Briefing {
  id: number;
  studentName: string;
  riskLevel: string;
  summary: string;
  recommendedAction: string;
}

export const DIRECT_ADVISOR_COMMANDS = ['CALL', 'REF', 'DONE', '1', '2', '3'] as const;
export const ADVISOR_COMMANDS = [...DIRECT_ADVISOR_COMMANDS, 'OTHER'] as const;

export type DirectAdvisorCommand = (typeof DIRECT_ADVISOR_COMMANDS)[number];
export type AdvisorCommand = (typeof ADVISOR_COMMANDS)[number];

export interface InterpretedReply {
  command: AdvisorCommand;
  studentId?: number;
  note?: string;
}

export function isAdvisorCommand(value: string): value is AdvisorCommand {
  return (ADVISOR_COMMANDS as readonly string[]).includes(value);
}

export function isDirectAdvisorCommand(value: string): value is DirectAdvisorCommand {
  return (DIRECT_ADVISOR_COMMANDS as readonly string[]).includes(value);
}
