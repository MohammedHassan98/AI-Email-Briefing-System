import {
  Briefing,
  InterpretedReply,
  Student,
  isAdvisorCommand,
} from '../../shared/types/domain';
import {
  isJsonRecord,
  toNumberValue,
  toOptionalTrimmedString,
  toStringValue,
} from '../../shared/utils/coercion';

export function buildBriefingPrompt(students: Student[]): string {
  const promptStudents = students.map((student) => ({
    id: student.id,
    firstName: student.firstName,
    lastName: student.lastName,
    riskLevel: student.riskLevel,
    riskReason: student.riskReason,
    lastActivityAt: student.lastActivityAt,
    notes: student.notes,
  }));

  return [
    'You are creating advisor-ready daily briefings for at-risk students.',
    'Return raw JSON only.',
    'DO NOT include any conversational filler, greetings, introductory text, or concluding remarks.',
    'The response must start with [ and end with ] and contain nothing else.',
    'Return an array of objects with this exact shape:',
    '[{"id":123,"studentName":"Jane Doe","riskLevel":"high","summary":"...","recommendedAction":"..."}]',
    'Each summary should be 1-2 sentences, concrete, and suitable for email.',
    'Each recommendedAction should be a short, direct next step for the advisor.',
    'Students:',
    JSON.stringify(promptStudents, null, 2),
  ].join('\n');
}

export function buildReplyPrompt(text: string, subject: string): string {
  return [
    'You classify short advisor email replies into commands.',
    'STRICT RULE: Return raw JSON only. NO Monologue. NO Reasoning. NO Explanations.',
    'DO NOT include any conversational filler, greetings, introductory text, or concluding remarks.',
    'The response must start with { and end with } and contain nothing else.',
    'Your response must be a single line of valid JSON.',
    'Use this exact shape:',
    '{"command":"CALL|REF|DONE|1|2|3|OTHER","studentId":123,"note":"short explanation"}',
    'If no student ID is present, use null for studentId.',
    `Subject: ${subject}`,
    `Reply text: ${text}`,
  ].join('\n');
}

export function buildFullBriefingPrompt(student: Student): string {
  return [
    `You are providing a comprehensive, deep-dive briefing on a specific student: ${student.firstName} ${student.lastName}.`,
    'Analyze their risk level, risk reasons, and advisor notes to provide a detailed assessment.',
    'Include observations about their activity and suggested academic interventions.',
    'Keep the tone professional and helpful for an advisor.',
    'Return plain text with multiple paragraphs.',
    'Student Details:',
    JSON.stringify(student, null, 2),
  ].join('\n');
}

export function toBriefing(value: unknown): Briefing {
  if (!isJsonRecord(value)) {
    throw new Error('AI response included an invalid briefing object.');
  }

  return {
    id: toNumberValue(value.id),
    studentName: toStringValue(value.studentName ?? value.student_name),
    riskLevel: toStringValue(value.riskLevel ?? value.risk_level),
    summary: toStringValue(value.summary),
    recommendedAction: toStringValue(value.recommendedAction ?? value.recommended_action),
  };
}

export function toInterpretedReply(value: unknown): InterpretedReply {
  if (!isJsonRecord(value)) {
    throw new Error('AI reply classification response was not an object.');
  }

  const command = toStringValue(value.command).toUpperCase();

  if (!isAdvisorCommand(command)) {
    throw new Error(`AI returned an unsupported command: ${command}`);
  }

  return {
    command,
    studentId:
      value.studentId === null || value.studentId === undefined
        ? undefined
        : toNumberValue(value.studentId),
    note: toOptionalTrimmedString(value.note) || undefined,
  };
}
