export interface InboundReply {
  fromEmail: string;
  subject: string;
  text: string;
}

export interface TestBriefingRouteLocals {
  advisorId?: number;
}

export interface ResendWebhookRouteLocals {
  inboundReply: InboundReply;
}
