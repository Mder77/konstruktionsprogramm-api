export type SecurityEventType =
  | "user_login"
  | "project_access"
  | "copy_journal_created"
  | "copy_journal_approved"
  | "cad_job_started"
  | "cad_job_completed"
  | "bulk_export"
  | "permission_denied";

export type SecurityDecision = "allow" | "warn" | "restrict" | "block";

export type SecurityEvent = {
  eventId: string;
  occurredAt: number;
  type: SecurityEventType;
  actorId?: string;
  projectId?: number;
  correlationId: string;
  metadata: Record<string, string | number | boolean | null>;
};

export type SecurityAgentDecision = {
  decision: SecurityDecision;
  reasonCode: string;
  message?: string;
  requiresAdminApproval?: boolean;
  expiresAt?: number;
};

/**
 * The security product is intentionally external. This adapter is the stable
 * boundary; a concrete connector is added only after its official API/auth
 * contract is supplied and reviewed.
 */
export interface ExternalSecurityAgent {
  evaluate(event: SecurityEvent): Promise<SecurityAgentDecision>;
}

export function shouldBlockConstructionAction(decision: SecurityAgentDecision) {
  return decision.decision === "block" || decision.decision === "restrict";
}
