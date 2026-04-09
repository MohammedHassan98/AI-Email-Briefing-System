import crypto from 'node:crypto';

import type { Request } from 'express';

export function getClientIp(request: Request): string {
  return request.ip || request.socket.remoteAddress || 'unknown';
}

export function logSecurityEvent(
  event: string,
  request: Request,
  details: Record<string, unknown> = {},
): void {
  console.warn(
    JSON.stringify({
      category: 'security',
      event,
      method: request.method,
      path: request.originalUrl,
      ip: getClientIp(request),
      timestamp: new Date().toISOString(),
      ...details,
    }),
  );
}

export function timingSafeStringEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  return (
    leftBuffer.length === rightBuffer.length && crypto.timingSafeEqual(leftBuffer, rightBuffer)
  );
}

export function getSingleHeaderValue(request: Request, headerName: string): string | undefined {
  const value = request.headers[headerName.toLowerCase()];

  if (typeof value === 'string') {
    return value;
  }

  return Array.isArray(value) ? value[0] : undefined;
}
