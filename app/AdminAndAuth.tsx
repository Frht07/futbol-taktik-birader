"use client";

import React, { useState } from "react";
import {
  ShieldCheck,
  UserPlus,
  LogIn,
  X,
  Users,
  Trash2,
  Crown,
  Edit3,
  MessageSquare,
  Megaphone,
  KeyRound,
  CheckCircle2,
} from "lucide-react";

export type UserRole = "Kurucu" | "Moderatör" | "Editör" | "Yazar" | "Üye";

export interface SiteUser {
  id: string;
  fullName: string;
  username: string;
  email: string;
  password: string;
  role: UserRole;
}

export const INITIAL_TEAM_USERS: SiteUser[] = [
  { id: "u-efe", fullName: "Efe Seyret", username: "efeseyret", email: "efe@futboltaktikbirader.com", password: "123456", role: "Kurucu" },
  { id: "u-ruzgar", fullName: "Rüzgar Seyret", username: "ruzgarseyret", email: "ruzgar@futboltaktikbirader.com", password: "123456", role: "Kurucu" },
  { id: "u-ferhat", fullName: "Ferhat", username: "ferhat", email: "ferhat@futboltaktikbirader.com", password: "123456", role: "Moderatör" },
  { id: "u-sefa", fullName: "Sefa Koçyiğit", username: "sefakocyigit", email: "sefa@futboltaktikbirader.com", password: "123456", role: "Moderatör" },
  { id: "u-yigithan", fullName: "Yiğithan Coşkuner", username: "yigithancoskuner", email: "yigithan@futboltaktikbirader.com", password: "123456", role: "Editör" },
  { id: "u-ege", fullName: "Ege Dervişoğlu", username: "egedervisoglu", email: "ege@futboltaktikbirader.com", password: "123456", role: "Editör" },
  { id: "u-cagdas", fullName: "Çağdaş Yanyatan", username: "cagdasyanyatan", email: "cagdas@futboltaktikbirader.com", password: "123456", role: "Editör" },
  { id: "u-huzeyfe", fullName: "Huzeyfe Borazan", username: "huzeyfeborazan", email: "huzeyfe@futboltaktikbirader.com", password: "123456", role: "Editör" },
  { id: "u-yagiz", fullName: "Yağız Arda Akyazı", username: "yagizarda", email: "yagiz@futboltaktikbirader.com", password: "123456", role: "Editör" },
];

export function getRoleBadgeStyle(role: UserRole) {
  switch (role) {
    case "Kurucu":
      return "bg-red-600 text-white border-red-400";
    case "Moderatör":
      return "bg-amber-500 text-black border-amber-300";
    case "Editör":
      return "bg-emerald-600 text-white border-emerald-400";
    case "Yazar":
      return "bg-sky-600 text-white border-sky-400";
    default:
      return "bg-zinc-700 text-gray-200 border-zinc-500";
  }
}

export function AuthModal({
  isOpen,
  onClose,
  users,
  onLoginSuccess,
  onRegisterUser,
}: {
  isOpen: boolean;
  onClose: () => void;
  users: SiteUser[];
  onLoginSuccess: (user: SiteUser) => void;
  onRegisterUser: (newUser: SiteUser) => void;
}) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [loginInput, setLoginInput] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [googleEmail, setGoogleEmail] = useState("");
  const [showGooglePrompt, setShowGooglePrompt] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const q = loginInput.trim().toLowerCase();
    const found = users.find(
      (u) =>
        (u.username.toLowerCase() === q || u.email.toLowerCase() === q) &&
        u.password === password
    );
    if (!found) {
      setError("Kullanıcı adı/e-posta veya şifre hatalı!");
      return;
    }
    onLoginSuccess(found);
    setLoginInput("");
    setPassword("");
    onClose();
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!fullName.trim() || !username.trim() || !email.trim() || !password.trim()) {
      setError("Lütfen tüm alanları doldurun.");
      return;
    }
    const exists = users.some(
      (u) =>
        u.username.toLowerCase() === username.trim().toLowerCase() ||
        u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (exists) {
      setError("Bu kullanıcı adı veya e-posta zaten kayıtlı.");
      return;
    }
    const created: SiteUser = {
      id: `u-${Date.now()}`,
      fullName: fullName.trim(),
      username: username.trim().toLowerCase(),
      email: email.trim().toLowerCase(),
      password: password.trim(),
      role: "Üye",
    };
    onRegisterUser(created);
    onLoginSuccess(created);
    setFullName("");
    setUsername("");
    setEmail("");
    setPassword("");
    onClose();
  };

  const handleGoogleMemberSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const cleanEmail = googleEmail.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setError("Geçerli bir Google e-posta adresi girin.");
      return;
    }

    const existing = users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (existing) {
      if (existing.role !== "Üye" && existing.role !== "Yazar") {
        setError("Bu hesap ekip hesabıdır; lütfen kullanıcı adı ve şifre ile giriş yapın.");
        return;
      }
      onLoginSuccess(existing);
      setGoogleEmail("");
      setShowGooglePrompt(false);
      onClose();
      return;
    }

    const prefix = cleanEmail.split("@")[0].replace(/[^a-z0-9_]/g, "") || "uye";
    let candidateUsername = prefix;
    let counter = 1;
    while (users.some((u) => u.username.toLowerCase() === candidateUsername.toLowerCase())) {
      candidateUsername = `${prefix}${counter}`;
      counter++;
    }

    const formattedName =
      prefix
        .split(/[._-]/)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ") || "Google Üyesi";

    const created: SiteUser = {
      id: `g-${Date.now()}`,
      fullName: formattedName,
      username: candidateUsername,
      email: cleanEmail,
      password: Math.random().toString(36).slice(2, 10),
      role: "Üye",
    };

    onRegisterUser(created);
    onLoginSuccess(created);
    setGoogleEmail("");
    setShowGooglePrompt(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-orange-500/40 bg-[#161618] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 bg-[#1E1E22] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-orange-500" />
            <span className="text-xs font-black uppercase text-white">Futbol Taktik Birader Hesap</span>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-gray-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5">
          <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-xl bg-black/50 p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition ${
                mode === "login" ? "bg-[#EA5B0C] text-white" : "text-gray-400 hover:text-white"
              }`}
            >
              <LogIn className="h-3.5 w-3.5" /> Giriş Yap
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition ${
                mode === "register" ? "bg-[#EA5B0C] text-white" : "text-gray-400 hover:text-white"
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" /> Kayıt Ol
            </button>
          </div>

          {error && (
            <div className="mb-3 rounded-lg border border-red-500/40 bg-red-950/40 px-3 py-2 text-xs font-semibold text-red-300">
              {error}
            </div>
          )}

          {mode === "login" ? (
            <form onSubmit={handleLogin} className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-bold text-gray-400">Kullanıcı Adı veya E-Posta</label>
                <input
                  type="text"
                  required
                  value={loginInput}
                  onChange={(e) => setLoginInput(e.target.value)}
                  placeholder="Kullanıcı adı veya e-posta"
                  className="w-full rounded-lg border border-white/15 bg-black/60 px-3 py-2.5 text-white outline-none focus:border-orange-500"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-gray-400">Şifre</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-white/15 bg-black/60 px-3 py-2.5 text-white outline-none focus:border-orange-500"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-[#EA5B0C] py-2.5 font-black text-white hover:bg-orange-600"
              >
                Giriş Yap
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-bold text-gray-400">Ad Soyad</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Adınız ve Soyadınız"
                  className="w-full rounded-lg border border-white/15 bg-black/60 px-3 py-2 text-white outline-none focus:border-orange-500"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-gray-400">Kullanıcı Adı</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="kullaniciadi"
                  className="w-full rounded-lg border border-white/15 bg-black/60 px-3 py-2 text-white outline-none focus:border-orange-500"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-gray-400">E-Posta Adresi</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ornek@mail.com"
                  className="w-full rounded-lg border border-white/15 bg-black/60 px-3 py-2 text-white outline-none focus:border-orange-500"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-gray-400">Şifre</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="En az 6 karakter"
                  className="w-full rounded-lg border border-white/15 bg-black/60 px-3 py-2 text-white outline-none focus:border-orange-500"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-emerald-600 py-2.5 font-black text-white hover:bg-emerald-500"
              >
                Üye Olarak Kaydol ve Giriş Yap
              </button>
            </form>
          )}

          <div className="mt-4 border-t border-white/10 pt-3.5 text-xs">
            {!showGooglePrompt ? (
              <button
                type="button"
                onClick={() => {
                  setShowGooglePrompt(true);
                  setError("");
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white py-2.5 font-bold text-zinc-900 transition hover:bg-gray-200"
              >
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-zinc-900 text-[10px] font-black text-white">
                  G
                </span>
                <span>Google ile Giriş Yap</span>
              </button>
            ) : (
              <form onSubmit={handleGoogleMemberSignIn} className="space-y-2 rounded-xl border border-white/10 bg-black/40 p-3">
                <label className="block text-[11px] font-bold text-gray-300">
                  Google Hesap E-Postası
                </label>
                <input
                  type="email"
                  required
                  value={googleEmail}
                  onChange={(e) => setGoogleEmail(e.target.value)}
                  placeholder="ornek@gmail.com"
                  className="w-full rounded-lg border border-white/15 bg-black/70 px-3 py-2 text-xs text-white outline-none focus:border-orange-500"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 rounded-lg bg-orange-600 py-2 text-xs font-bold text-white hover:bg-orange-500"
                  >
                    Devam Et
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowGooglePrompt(false)}
                    className="rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold text-gray-300"
                  >
                    İptal
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminPanel({
  currentUser,
  users,
  onUpdateUsers,
  posts,
  onDeletePost,
  onDeleteComment,
  tickerText,
  onUpdateTicker,
  heroTitle,
  onUpdateHeroTitle,
}: {
  currentUser: SiteUser;
  users: SiteUser[];
  onUpdateUsers: (updated: SiteUser[]) => void;
  posts: any[];
  onDeletePost: (postId: string) => void;
  onDeleteComment: (postId: string, commentId: string) => void;
  tickerText: string;
  onUpdateTicker: (val: string) => void;
  heroTitle: string;
  onUpdateHeroTitle: (val: string) => void;
}) {
  const [trafficStats, setTrafficStats] = useState<{
    activeVisitors: number;
    totalEvents: number;
    topPaths: { path: string; count: number }[];
  }>({ activeVisitors: 0, totalEvents: 0, topPaths: [] });

  React.useEffect(() => {
    let active = true;
    const load = () => {
      fetch("/api/traffic", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!active || !d) return;
          setTrafficStats({
            activeVisitors: Number(d.activeVisitors  ?? d.activeCount  ?? 0),
            totalEvents: Number(d.totalEvents  ?? d.eventCount  ?? 0),
            topPaths: Array.isArray(d.topPaths) ? d.topPaths.slice(0, 4) : [],
          });
        })
        .catch(() => {});
    };
    load();
    const id = setInterval(load, 15000);
    return () => { active = false; clearInterval(id); };
  }, []);

  const [adminTab, setAdminTab] = useState<"uyeler" | "icerik" | "yorumlar" | "site">("uyeler");
  const [newPassUserId, setNewPassUserId] = useState<string | null>(null);
  const [newPassValue, setNewPassValue] = useState("");
  const [savedNotice, setSavedNotice] = useState("");

  const isKurucu = currentUser.role === "Kurucu";
  const isModerator = currentUser.role === "Moderatör";

  const showSaved = (msg: string) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(""), 2500);
  };

  const handleRoleChange = (userId: string, targetCurrentRole: UserRole, newRole: UserRole) => {
    if (isKurucu) {
      const updated = users.map((u) => (u.id === userId ? { ...u, role: newRole } : u));
      onUpdateUsers(updated);
      showSaved("Kullanıcı yetki unvanı güncellendi!");
      return;
    }
    if (isModerator) {
      if (targetCurrentRole === "Kurucu" || targetCurrentRole === "Moderatör" || targetCurrentRole === "Editör") {
        showSaved("Moderatörler Kurucu, Moderatör ve Editör rollerini değiştiremez.");
        return;
      }
      if (newRole !== "Yazar" && newRole !== "Üye") {
        showSaved("Moderatörler yalnızca Yazar veya Üye seçebilir.");
        return;
      }
      const updated = users.map((u) => (u.id === userId ? { ...u, role: newRole } : u));
      onUpdateUsers(updated);
      showSaved("Yazar seçimi güncellendi!");
    }
  };

  const handlePasswordReset = (userId: string) => {
    if (!newPassValue.trim()) return;
    const updated = users.map((u) =>
      u.id === userId ? { ...u, password: newPassValue.trim() } : u
    );
    onUpdateUsers(updated);
    setNewPassUserId(null);
    setNewPassValue("");
    showSaved("Şifre başarıyla güncellendi!");
  };

  const handleRemoveUser = (userId: string) => {
    if (!isKurucu) return;
    onUpdateUsers(users.filter((u) => u.id !== userId));
    showSaved("Kullanıcı sistemden kaldırıldı.");
  };

  const allComments = posts.flatMap((p) =>
    (p.commentsList || []).map((c: any) => ({
      postId: p.id,
      postTitle: p.title,
      commentId: c.id,
      user: c.user,
      text: c.text,
    }))
  );

  return (
    <section className="space-y-4 rounded-xl border border-orange-500/40 bg-[#161618] p-5 shadow-2xl">
      <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3.5 text-xs text-gray-200">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-black uppercase tracking-wider text-emerald-400">Canl? Trafik ?zeti</span>
          <div className="flex items-center gap-3 font-bold">
            <span>Aktif Ki?i: <strong className="text-white">{trafficStats.activeVisitors}</strong></span>
            <span>Toplam Hareket: <strong className="text-white">{trafficStats.totalEvents}</strong></span>
          </div>
        </div>
        {trafficStats.topPaths.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {trafficStats.topPaths.map((tp, idx) => (
              <span key={idx} className="rounded-md border border-white/10 bg-black/30 px-2 py-0.5 text-[11px] text-gray-300">
                {tp.path} ({tp.count})
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <Crown className="h-5 w-5 text-orange-500" />
            <h1 className="text-base font-black text-white sm:text-lg">
              Yönetim ve Moderasyon Paneli
            </h1>
            <span className={`rounded border px-2 py-0.5 text-[10px] font-black ${getRoleBadgeStyle(currentUser.role)}`}>
              {currentUser.role}
            </span>
          </div>
          <p className="mt-1 text-xs text-gray-400">
            Hoş geldin <strong className="text-white">{currentUser.fullName}</strong>. {isKurucu ? "Tüm yetki unvanlarını ve siteyi yönetebilirsin." : "Üyeler arasından Yazar seçebilir, içerikleri ve yorumları denetleyebilirsin."}
          </p>
        </div>

        {savedNotice && (
          <div className="flex items-center gap-1.5 rounded-lg bg-emerald-600/20 px-3 py-1.5 text-xs font-bold text-emerald-400">
            <CheckCircle2 className="h-4 w-4" /> {savedNotice}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-black/50 p-1 text-xs font-bold sm:grid-cols-4">
        <button
          onClick={() => setAdminTab("uyeler")}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition ${
            adminTab === "uyeler" ? "bg-[#EA5B0C] text-white" : "text-gray-400 hover:text-white"
          }`}
        >
          <Users className="h-3.5 w-3.5" /> Ekip ve Üyeler ({users.length})
        </button>
        <button
          onClick={() => setAdminTab("icerik")}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition ${
            adminTab === "icerik" ? "bg-[#EA5B0C] text-white" : "text-gray-400 hover:text-white"
          }`}
        >
          <Edit3 className="h-3.5 w-3.5" /> Yazılar ({posts.length})
        </button>
        <button
          onClick={() => setAdminTab("yorumlar")}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition ${
            adminTab === "yorumlar" ? "bg-[#EA5B0C] text-white" : "text-gray-400 hover:text-white"
          }`}
        >
          <MessageSquare className="h-3.5 w-3.5" /> Yorumlar ({allComments.length})
        </button>
        <button
          onClick={() => setAdminTab("site")}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition ${
            adminTab === "site" ? "bg-[#EA5B0C] text-white" : "text-gray-400 hover:text-white"
          }`}
        >
          <Megaphone className="h-3.5 w-3.5" /> Duyuru ve Manşet
        </button>
      </div>

      {adminTab === "uyeler" && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-black/30 text-gray-400">
                <th className="py-2.5 pl-3">Ad Soyad</th>
                <th className="py-2.5">Kullanıcı Adı / E-Posta</th>
                <th className="py-2.5">Yetki Unvanı</th>
                <th className="py-2.5 pr-3 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {users.map((u) => {
                const modCanToggleWriter = isModerator && (u.role === "Üye" || u.role === "Yazar");
                return (
                  <tr key={u.id} className="hover:bg-white/5">
                    <td className="py-3 pl-3 font-bold text-white">{u.fullName}</td>
                    <td className="py-3 text-gray-300">
                      <div>@{u.username}</div>
                      <div className="text-[11px] text-gray-500">{u.email}</div>
                    </td>
                    <td className="py-3">
                      {isKurucu ? (
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, u.role, e.target.value as UserRole)}
                          className="rounded-lg border border-white/15 bg-black/70 px-2.5 py-1 text-xs font-bold text-white outline-none focus:border-orange-500"
                        >
                          <option value="Kurucu">Kurucu</option>
                          <option value="Moderatör">Moderatör</option>
                          <option value="Editör">Editör</option>
                          <option value="Yazar">Yazar</option>
                          <option value="Üye">Üye</option>
                        </select>
                      ) : modCanToggleWriter ? (
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, u.role, e.target.value as UserRole)}
                          className="rounded-lg border border-sky-500/40 bg-black/70 px-2.5 py-1 text-xs font-bold text-sky-300 outline-none focus:border-sky-400"
                        >
                          <option value="Üye">Üye</option>
                          <option value="Yazar">Yazar</option>
                        </select>
                      ) : (
                        <span className={`rounded border px-2 py-0.5 text-[10px] font-black ${getRoleBadgeStyle(u.role)}`}>
                          {u.role}
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {newPassUserId === u.id ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="text"
                              value={newPassValue}
                              onChange={(e) => setNewPassValue(e.target.value)}
                              placeholder="Yeni şifre"
                              className="w-24 rounded border border-white/20 bg-black px-2 py-1 text-xs text-white"
                            />
                            <button
                              onClick={() => handlePasswordReset(u.id)}
                              className="rounded bg-emerald-600 px-2 py-1 text-[11px] font-bold text-white"
                            >
                              Kaydet
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setNewPassUserId(u.id);
                              setNewPassValue("");
                            }}
                            className="flex items-center gap-1 rounded bg-white/10 px-2 py-1 text-[11px] font-semibold text-gray-200 hover:bg-orange-600"
                            title="Şifre Değiştir"
                          >
                            <KeyRound className="h-3 w-3" /> Şifre
                          </button>
                        )}
                        {isKurucu && u.role !== "Kurucu" && (
                          <button
                            onClick={() => handleRemoveUser(u.id)}
                            className="rounded bg-red-600/20 p-1.5 text-red-400 hover:bg-red-600 hover:text-white"
                            title="Üyeyi Sil"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {adminTab === "icerik" && (
        <div className="space-y-2.5">
          {posts.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#1E1E22] p-3 text-xs">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-orange-600/20 px-2 py-0.5 text-[10px] font-bold uppercase text-orange-400">
                    {p.tab}
                  </span>
                  <span className="font-bold text-gray-300">{p.author}</span>
                  <span className="text-[11px] text-gray-500">• {p.time}</span>
                </div>
                <p className="mt-1 truncate font-bold text-white">{p.title}</p>
              </div>
              <button
                onClick={() => {
                  onDeletePost(p.id);
                  showSaved("İçerik yayından kaldırıldı.");
                }}
                className="flex shrink-0 items-center gap-1 rounded-lg bg-red-600/20 px-3 py-1.5 font-bold text-red-400 hover:bg-red-600 hover:text-white"
              >
                <Trash2 className="h-3.5 w-3.5" /> Sil
              </button>
            </div>
          ))}
        </div>
      )}

      {adminTab === "yorumlar" && (
        <div className="space-y-2.5">
          {allComments.length === 0 ? (
            <p className="py-6 text-center text-xs text-gray-400">Denetlenecek yorum bulunmuyor.</p>
          ) : (
            allComments.map((c) => (
              <div key={c.commentId} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#1E1E22] p-3 text-xs">
                <div>
                  <p className="text-[11px] text-gray-500">Yazı: {c.postTitle}</p>
                  <p className="mt-1">
                    <strong className="text-orange-400">{c.user}: </strong>
                    <span className="text-gray-200">{c.text}</span>
                  </p>
                </div>
                <button
                  onClick={() => {
                    onDeleteComment(c.postId, c.commentId);
                    showSaved("Yorum silindi.");
                  }}
                  className="shrink-0 rounded-lg bg-red-600/20 px-3 py-1.5 font-bold text-red-400 hover:bg-red-600 hover:text-white"
                >
                  Yorumu Sil
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {adminTab === "site" && (
        <div className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-bold text-gray-300">Üst Son Dakika Bandı (Ticker Yazısı)</label>
            <input
              type="text"
              value={tickerText}
              onChange={(e) => onUpdateTicker(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-black/60 px-3 py-2 text-white outline-none focus:border-orange-500"
            />
          </div>
          <div>
            <label className="mb-1 block font-bold text-gray-300">Ana Sayfa Büyük Manşet Başlığı</label>
            <input
              type="text"
              value={heroTitle}
              onChange={(e) => onUpdateHeroTitle(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-black/60 px-3 py-2 text-white outline-none focus:border-orange-500"
            />
          </div>
          <button
            type="button"
            onClick={() => showSaved("Site duyuru ve manşet ayarları kaydedildi!")}
            className="rounded-lg bg-emerald-600 px-4 py-2 font-bold text-white hover:bg-emerald-500"
          >
            Ayarları Kaydet
          </button>
        </div>
      )}
    </section>
  );
}