"use client";

import { useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  Search,
  Shield,
  Ban,
  CheckCircle2,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { AppRole, getRoleLabel, IntenseUser } from "@/lib/auth";

export default function UserManagementPanel({
  currentUser,
  onNotify,
}: {
  currentUser: IntenseUser;
  onNotify: (msg: string) => void;
}) {
  const [users, setUsers] = useState<IntenseUser[]>([]);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [showModal, setShowModal] = useState(false);

  // Direct staff creation form
  const [newUsername, setNewUsername] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState<AppRole>("author");
  const [newBio, setNewBio] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadUsers = () => {
    const qs = new URLSearchParams();
    if (query.trim()) qs.set("q", query.trim());
    if (roleFilter !== "ALL") qs.set("role", roleFilter);
    apiFetch<IntenseUser[]>(`/profiles?${qs.toString()}`)
      .then((rows) => {
        if (Array.isArray(rows)) setUsers(rows);
      })
      .catch(() => {
        // Fallback demo user list if backend unreachable
        setUsers([
          {
            id: currentUser.id || "1",
            username: currentUser.username,
            email: currentUser.email,
            role: "super_admin",
            level: currentUser.level || 12,
            exp: currentUser.exp || 3450,
            status: "active",
          },
          {
            id: "2",
            username: "Kratos_ID",
            email: "kratos@intensegaming.id",
            role: "author",
            level: 8,
            exp: 2290,
            status: "active",
          },
          {
            id: "3",
            username: "TechWiz",
            email: "techwiz@intensegaming.id",
            role: "editor",
            level: 7,
            exp: 1840,
            status: "active",
          },
          {
            id: "4",
            username: "AnimeLover99",
            email: "anime99@mail.com",
            role: "reader",
            level: 4,
            exp: 1120,
            status: "active",
          },
        ]);
      });
  };

  useEffect(() => {
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleFilter]);

  const handleRoleChange = async (userId: string, nextRole: AppRole) => {
    try {
      const updated = await apiFetch<IntenseUser>(`/profiles/${userId}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role: nextRole }),
      });
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: updated.role } : u)),
      );
      onNotify(`Role diperbarui menjadi ${getRoleLabel(nextRole)}.`);
    } catch (err: unknown) {
      onNotify(
        err instanceof Error ? err.message : "Gagal mengubah role user.",
      );
    }
  };

  const handleToggleStatus = async (u: IntenseUser) => {
    if (!u.id) return;
    const nextStatus = u.status === "suspended" ? "active" : "suspended";
    try {
      const updated = await apiFetch<IntenseUser>(
        `/profiles/${u.id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: nextStatus }),
        },
      );
      setUsers((prev) =>
        prev.map((row) =>
          row.id === u.id ? { ...row, status: updated.status } : row,
        ),
      );
      onNotify(
        nextStatus === "suspended"
          ? `Akun ${u.username} dinonaktifkan.`
          : `Akun ${u.username} diaktifkan kembali.`,
      );
    } catch (err: unknown) {
      onNotify(
        err instanceof Error ? err.message : "Gagal memperbarui status user.",
      );
    }
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const created = await apiFetch<IntenseUser>("/profiles/staff", {
        method: "POST",
        body: JSON.stringify({
          username: newUsername,
          email: newEmail,
          password: newPassword,
          role: newRole,
          bio: newBio,
        }),
      });
      setUsers((prev) => [created, ...prev]);
      setShowModal(false);
      setNewUsername("");
      setNewEmail("");
      setNewPassword("");
      setNewBio("");
      onNotify(
        `Akun ${getRoleLabel(newRole)} "${created.username}" berhasil dibuat langsung!`,
      );
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : "Gagal membuat akun staf baru.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const visibleUsers = users.filter((u) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      u.username.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="bg-[#132538] border border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-[#D4AF37]" />
            Manajemen User &amp; Penugasan Staf
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Angkat pembaca biasa menjadi Author/Editor atau tambahkan akun staf secara langsung tanpa halaman registrasi.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 bg-linear-to-r from-[#D4AF37] to-[#FDE047] text-[#0A1622] text-xs font-extrabold px-4 py-2.5 rounded-xl cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          Tambah Author / Editor Langsung
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari username atau email..."
            className="w-full bg-[#132538] text-xs text-white placeholder-slate-400 pl-10 pr-4 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-[#D4AF37]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {["ALL", "super_admin", "editor", "author", "reader"].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                roleFilter === r
                  ? "bg-[#D4AF37] text-[#0A1622]"
                  : "bg-[#132538] text-slate-300 border border-slate-800 hover:text-white"
              }`}
            >
              {r === "ALL" ? "Semua Role" : getRoleLabel(r)}
            </button>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-[#132538] border border-slate-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#0A1622] text-[11px] font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-800">
                <th className="py-3.5 px-5">Pengguna</th>
                <th className="py-3.5 px-4">Level &amp; EXP</th>
                <th className="py-3.5 px-4">Role / Hak Akses</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-sm">
              {visibleUsers.map((u) => {
                const isSelf = u.id === currentUser.id;
                return (
                  <tr key={u.id || u.email} className="hover:bg-[#0A1622]/40">
                    <td className="py-3.5 px-5">
                      <p className="font-bold text-white">{u.username}</p>
                      <p className="text-xs text-slate-400">{u.email}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      <span className="font-extrabold text-[#FDE047]">
                        Lv.{u.level || 1}
                      </span>{" "}
                      <span className="text-slate-400">
                        ({(u.exp || 0).toLocaleString("id-ID")} EXP)
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        disabled={isSelf}
                        value={String(u.role || "reader")}
                        onChange={(e) =>
                          u.id &&
                          handleRoleChange(u.id, e.target.value as AppRole)
                        }
                        className="bg-[#0A1622] text-xs font-bold text-white px-3 py-1.5 rounded-lg border border-slate-700 focus:outline-none focus:border-[#D4AF37] disabled:opacity-60 cursor-pointer"
                      >
                        <option value="reader">Pembaca (Reader)</option>
                        <option value="author">Author</option>
                        <option value="editor">Editor</option>
                        <option value="super_admin">Super Admin</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-md border ${
                          u.status === "suspended"
                            ? "bg-rose-500/15 text-rose-300 border-rose-500/40"
                            : "bg-emerald-500/15 text-emerald-300 border-emerald-500/40"
                        }`}
                      >
                        {u.status === "suspended" ? "Suspended" : "Aktif"}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      {!isSelf && u.id && (
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(u)}
                          className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-lg bg-[#0A1622] border border-slate-700 text-slate-300 hover:border-[#D4AF37] cursor-pointer"
                        >
                          {u.status === "suspended" ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                              Aktifkan
                            </>
                          ) : (
                            <>
                              <Ban className="w-3.5 h-3.5 text-rose-400" />
                              Suspend
                            </>
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Direct Staff Creation */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#132538] border border-[#D4AF37]/60 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
                <Shield className="w-5 h-5 text-[#D4AF37]" />
                Tambah Akun Staf Langsung
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 text-xs text-rose-300 bg-rose-500/15 border border-rose-500/40 p-3 rounded-xl">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateStaff} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Username
                </label>
                <input
                  type="text"
                  required
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="Contoh: RezaEditor"
                  className="w-full bg-[#0A1622] text-sm text-white px-3.5 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Email Staf
                </label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="reza@intensegaming.id"
                  className="w-full bg-[#0A1622] text-sm text-white px-3.5 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Password Sementara
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full bg-[#0A1622] text-sm text-white px-3.5 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Role Jabatan
                </label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as AppRole)}
                  className="w-full bg-[#0A1622] text-sm text-white px-3.5 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
                >
                  <option value="author">Author (Penulis Artikel)</option>
                  <option value="editor">Editor (Peninjau &amp; Penerbit)</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Catatan / Spesialisasi (Opsional)
                </label>
                <input
                  type="text"
                  value={newBio}
                  onChange={(e) => setNewBio(e.target.value)}
                  placeholder="Spesialis Review RPG & Hardware"
                  className="w-full bg-[#0A1622] text-sm text-white px-3.5 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-300 bg-[#0A1622] border border-slate-700 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-[#D4AF37] hover:bg-[#FDE047] text-[#0A1622] text-xs font-extrabold px-5 py-2 rounded-xl cursor-pointer disabled:opacity-60"
                >
                  {submitting ? "Membuat..." : "Buat Akun Staf"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
