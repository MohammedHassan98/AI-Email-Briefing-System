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

export type AdvisorCommand = 'CALL' | 'REF' | 'DONE' | '1' | '2' | '3' | 'OTHER';

export interface InterpretedReply {
  command: AdvisorCommand;
  studentId?: number;
  note?: string;
}
