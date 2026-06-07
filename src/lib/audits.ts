import { createClient } from "@/lib/supabase/server";

type AuditLogInput = {
  userId?: string;
  action: string;
  entityType: string;
  entityId?: string;
  entityTitle?: string;
  metadata?: Record<string, unknown>;
};

export async function createAuditLog({
  userId,
  action,
  entityType,
  entityId,
  entityTitle,
  metadata = {},
}: AuditLogInput) {
  const supabase = await createClient();

  let resolvedUserId = userId;

  if (!resolvedUserId) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    resolvedUserId = user?.id;
  }

  if (!resolvedUserId) return;

  const { error } = await supabase.from("audit_logs").insert({
    user_id: resolvedUserId,
    action,
    entity_type: entityType,
    entity_id: entityId || null,
    entity_title: entityTitle || null,
    metadata,
  });

  if (error) {
    console.error("Erro ao registrar auditoria:", error.message);
  }
}