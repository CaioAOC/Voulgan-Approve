/**
 * Tipos de sessao de usuario
 */
export type SessionRole = "client" | "admin";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: SessionRole;
  avatarUrl?: string;
  token?: string;
}

const SESSION_STORAGE_KEY = "soma_approve_session";

function isValidSessionUser(user: unknown): user is SessionUser {
  if (!user || typeof user !== "object") return false;

  const candidate = user as Partial<SessionUser>;

  return (
    typeof candidate.id === "string" &&
    candidate.id.length > 0 &&
    typeof candidate.name === "string" &&
    candidate.name.length > 0 &&
    typeof candidate.email === "string" &&
    candidate.email.length > 0 &&
    (candidate.role === "admin" || candidate.role === "client") &&
    typeof candidate.token === "string" &&
    candidate.token.length > 0
  );
}

/**
 * Salva sessao do usuario no localStorage
 */
export function setSessionUser(user: SessionUser): void {
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
  } catch (error) {
    console.error("Erro ao salvar sessao:", error);
  }
}

/**
 * Recupera sessao do usuario do localStorage
 */
export function getSessionUser(): SessionUser | null {
  try {
    const data = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!data) return null;

    const parsed = JSON.parse(data) as unknown;

    if (!isValidSessionUser(parsed)) {
      localStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }

    return parsed;
  } catch (error) {
    console.error("Erro ao recuperar sessao:", error);
    return null;
  }
}

/**
 * Remove sessao do usuario (logout)
 */
export function clearSessionUser(): void {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch (error) {
    console.error("Erro ao limpar sessao:", error);
  }
}

/**
 * Verifica se ha uma sessao ativa
 */
export function hasActiveSession(): boolean {
  return getSessionUser() !== null;
}

/**
 * Verifica se o usuario atual e admin
 */
export function isAdmin(): boolean {
  const user = getSessionUser();
  return user?.role === "admin";
}
