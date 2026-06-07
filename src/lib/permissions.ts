export type Role =
  | "oficiais_intermediarios"
  | "oficiais_superiores"
  | "oficiais_generais"
  | "estado_maior"
  | "alto_comando"
  | "jornal"
  | "stm"
  | "governo_federal"
  | "administrador"
  | "usuario";

export function canAccessDashboard(role?: Role | null) {
  return Boolean(role && role !== "usuario");
}

export function canManageOfficialContent(role?: Role | null) {
  return [
    "oficiais_intermediarios",
    "oficiais_superiores",
    "oficiais_generais",
    "estado_maior",
    "alto_comando",
    "governo_federal",
    "administrador",
  ].includes(role ?? "");
}

export function canManageNews(role?: Role | null) {
  return ["jornal", "governo_federal", "administrador"].includes(role ?? "");
}

export function canManageVerdicts(role?: Role | null) {
  return ["stm", "governo_federal", "administrador"].includes(role ?? "");
}

export function canManageInstitutionalPages(role?: Role | null) {
  return ["governo_federal", "administrador"].includes(role ?? "");
}

export function canManageUsers(role?: Role | null) {
  return role === "administrador";
}

export function canViewAuditLogs(role?: Role | null) {
  return role === "administrador";
}

export function canAccessTrash(role?: Role | null) {
  return ["governo_federal", "administrador"].includes(role ?? "");
}

export function canOverrideContent(role?: Role | null) {
  return ["governo_federal", "administrador"].includes(role ?? "");
}