export interface BriefingRunResult {
  advisorId: number;
  advisorEmail: string;
  status: 'sent' | 'skipped' | 'failed';
  studentCount: number;
  briefingCount: number;
  messageId?: string;
  error?: string;
}
