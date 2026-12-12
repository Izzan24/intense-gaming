export type AppRole = "super_admin" | "editor" | "author" | "reader";

export interface IntenseUser {
  id?: string;
  email: string;
  username: string;
  role?: AppRole | string;
  status?: string;
  exp?: number;
  level?: number;
  badges?: string[];
  login_streak?: number;
  articles_read?: number;
  votes_cast?: number;
  comments_count?: number;
  created_at?: string;
}

export function normalizeRole(role?: string | null): AppRole {
  const r = (role || "reader").toLowerCase().trim();
  if (r === "admin" || r === "super_admin") return "super_admin";
  if (r === "editor") return "editor";
  if (r === "author") return "author";
  return "reader";
}

export function getRoleLabel(role?: string | null): string {
  const norm = normalizeRole(role);
  if (norm === "super_admin") return "Super Admin";
  if (norm === "editor") return "Editor";
  if (norm === "author") return "Author";
  return "Pembaca";
}

export function getRankTitle(level = 1): string {
  if (level >= 15) return "Grand Mythic Archivist";
  if (level >= 10) return "Lore Master";
  if (level >= 7) return "Cyber Vanguard";
  if (level >= 4) return "Arcane Critic";
  if (level >= 2) return "Pixel Explorer";
  return "Novice Challenger";
}

export function getStoredUser(): IntenseUser | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("intense_user");
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as IntenseUser;
    return { ...parsed, role: normalizeRole(parsed.role) };
  } catch {
    return null;
  }
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("intense_token");
}

export function saveAuthSession(user: IntenseUser | null, token?: string | null) {
  if (typeof window === "undefined") return;
  if (user) {
    localStorage.setItem(
      "intense_user",
      JSON.stringify({ ...user, role: normalizeRole(user.role) }),
    );
  }
  if (token) {
    localStorage.setItem("intense_token", token);
  }
  window.dispatchEvent(new Event("intense-auth-change"));
}

export function clearAuthSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("intense_user");
  localStorage.removeItem("intense_token");
  window.dispatchEvent(new Event("intense-auth-change"));
}

export function canCreateArticle(user: IntenseUser | null): boolean {
  if (!user) return false;
  const role = normalizeRole(user.role);
  return role === "super_admin" || role === "editor" || role === "author";
}

export function isSuperAdmin(user: IntenseUser | null): boolean {
  return normalizeRole(user?.role) === "super_admin";
}

export function isEditorOrAdmin(user: IntenseUser | null): boolean {
  const r = normalizeRole(user?.role);
  return r === "super_admin" || r === "editor";
}
