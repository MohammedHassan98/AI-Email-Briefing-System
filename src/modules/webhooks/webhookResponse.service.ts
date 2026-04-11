import { env } from '../../config/env';
import { Briefing, Student } from '../../shared/types/domain';
import { escapeHtml } from '../../shared/utils/html';

export interface WebhookEmailResponse {
  subject: string;
  html: string;
  text: string;
}

const CAMPUS_RESOURCES = [
  { name: 'Student Health Services', building: 'Health & Wellness Center', phone: '(555) 123-4567' },
  { name: 'Career Center', building: 'Student Union, Room 202', phone: '(555) 123-4568' },
  { name: 'Counseling & Psychological Services (CAPS)', building: 'Health & Wellness Center, 3rd Floor', phone: '(555) 123-4569' },
  { name: 'Academic Advisor Hub', building: 'Old Main, Suite 100', phone: '(555) 123-4570' },
  { name: 'Campus Security / Police', building: 'Public Safety Building', phone: '(555) 123-4571' },
  { name: 'Financial Aid Office', building: 'Administration Hall', phone: '(555) 123-4572' },
  { name: 'Student Success Center (Tutoring)', building: 'University Library, Level 2', phone: '(555) 123-4573' },
];

export function buildCallConfirmation(student: Student): WebhookEmailResponse {
  const timestamp = new Date().toLocaleString();
  const name = `${student.firstName} ${student.lastName}`;
  
  return {
    subject: `Confirmation: Call logged for ${name}`,
    html: `
      <div style="font-family:sans-serif;line-height:1.6;color:#0f172a;">
        <h2 style="color:#2563eb;">Call Logged</h2>
        <p>A call action has been successfully recorded for <strong>${escapeHtml(name)}</strong>.</p>
        <p style="font-size:14px;color:#64748b;">Timestamp: ${timestamp}</p>
      </div>
    `,
    text: `Call action logged for ${name} at ${timestamp}.`,
  };
}

export function buildReferralList(student: Student): WebhookEmailResponse {
  const name = `${student.firstName} ${student.lastName}`;
  const resourceRows = CAMPUS_RESOURCES.map((r, i) => `
    <li style="margin-bottom:12px;">
      <strong>${i + 1}. ${escapeHtml(r.name)}</strong><br/>
      <span style="font-size:14px;color:#475569;">Building: ${escapeHtml(r.building)}</span><br/>
      <span style="font-size:14px;color:#475569;">Phone: ${escapeHtml(r.phone)}</span>
    </li>
  `).join('');

  return {
    subject: `Campus Referrals for ${name}`,
    html: `
      <div style="font-family:sans-serif;line-height:1.6;color:#0f172a;">
        <h2 style="color:#7c3aed;">Campus Resources</h2>
        <p>Here are the recommended referrals for <strong>${escapeHtml(name)}</strong>:</p>
        <ul style="padding-left:0;list-style:none;">
          ${resourceRows}
        </ul>
      </div>
    `,
    text: `Referral list for ${name}:\n\n` + CAMPUS_RESOURCES.map((r, i) => `${i + 1}. ${r.name} - Building: ${r.building}, Phone: ${r.phone}`).join('\n'),
  };
}

export function buildResolutionConfirmation(student: Student): WebhookEmailResponse {
  const name = `${student.firstName} ${student.lastName}`;
  
  return {
    subject: `Confirmation: ${name} marked as resolved`,
    html: `
      <div style="font-family:sans-serif;line-height:1.6;color:#0f172a;">
        <h2 style="color:#10b981;">Case Resolved</h2>
        <p><strong>${escapeHtml(name)}</strong> has been removed from your at-risk list and marked as resolved.</p>
      </div>
    `,
    text: `${name} has been marked as resolved.`,
  };
}

export function buildFullBriefingEmail(student: Student, briefing: string): WebhookEmailResponse {
  const name = `${student.firstName} ${student.lastName}`;
  
  return {
    subject: `Full Case Briefing: ${name}`,
    html: `
      <div style="font-family:sans-serif;line-height:1.6;color:#0f172a;">
        <h2 style="color:#0f172a;">Detailed Briefing: ${escapeHtml(name)}</h2>
        <div style="background:#f8fafc;padding:20px;border-radius:12px;border:1px solid #e2e8f0;">
          <p style="white-space:pre-wrap;">${escapeHtml(briefing)}</p>
        </div>
        <hr style="margin:24px 0;border:0;border-top:1px solid #e2e8f0;"/>
        <h3>Student Background</h3>
        <p><strong>Risk Level:</strong> ${escapeHtml(student.riskLevel)}</p>
        <p><strong>Risk Reason:</strong> ${escapeHtml(student.riskReason || 'N/A')}</p>
        <p><strong>Last Activity:</strong> ${student.lastActivityAt || 'Unknown'}</p>
        <p><strong>Notes:</strong> ${escapeHtml(student.notes || 'No advisor notes found.')}</p>
      </div>
    `,
    text: `Full Case Briefing: ${name}\n\n${briefing}\n\nBackground:\nRisk Level: ${student.riskLevel}\nRisk Reason: ${student.riskReason}\nLast Activity: ${student.lastActivityAt}\nNotes: ${student.notes}`,
  };
}

export function buildAiInterpretationEmail(text: string): WebhookEmailResponse {
  return {
    subject: 'AI Response to your inquiry',
    html: `
      <div style="font-family:sans-serif;line-height:1.6;color:#0f172a;">
        <h2 style="color:#2563eb;">AI Assistant Reply</h2>
        <div style="padding:20px;background:#f1f5f9;border-radius:8px;">
          ${escapeHtml(text)}
        </div>
      </div>
    `,
    text: `AI Assistant Reply:\n\n${text}`,
  };
}
