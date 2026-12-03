import crypto from "crypto";
import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";

function hashPassword(password: string, salt?: string) {
  const actualSalt = salt || crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, actualSalt, 64).toString("hex");
  return `${actualSalt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string) {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return password === storedHash;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token")?.trim();
    const supabase = getSupabaseServerClient();

    const { data: usersData, error: usersErr } = await supabase
      .from("app_users")
      .select("id, username, email, role, is_active, last_login_at, created_at")
      .order("created_at", { ascending: true });

    if (usersErr) {
      return NextResponse.json({ error: usersErr.message }, { status: 500 });
    }

    let sessionUser = null;
    if (token) {
      const tokenHash = hashToken(token);
      const { data: sessionRow } = await supabase
        .from("user_sessions")
        .select("user_id, expires_at, remember_me")
        .eq("token_hash", tokenHash)
        .maybeSingle();

      if (sessionRow && new Date(sessionRow.expires_at).getTime() > Date.now()) {
        const { data: uRow } = await supabase
          .from("app_users")
          .select("id, username, email, role, is_active, last_login_at, created_at")
          .eq("id", sessionRow.user_id)
          .maybeSingle();
        if (uRow && uRow.is_active) {
          sessionUser = uRow;
        }
      }
    }

    return NextResponse.json({ users: usersData || [], sessionUser });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Auth verisi alinamadi." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const action = body.action;
    const supabase = getSupabaseServerClient();

    if (action === "seed_users" && Array.isArray(body.users)) {
      for (const u of body.users) {
        if (!u?.username) continue;
        const uname = String(u.username).trim();
        const role = ["admin", "moderator", "editor", "user"].includes(u.role) ? u.role : "user";
        const { data: existing } = await supabase
          .from("app_users")
          .select("id")
          .eq("username", uname)
          .maybeSingle();

        if (!existing) {
          await supabase.from("app_users").insert({
            username: uname,
            email: u.email ? String(u.email).trim() : null,
            password_hash: hashPassword(String(u.password || "123456")),
            role,
            is_active: true,
          });
        }
      }

      const { data: usersData } = await supabase
        .from("app_users")
        .select("id, username, email, role, is_active, last_login_at, created_at")
        .order("created_at", { ascending: true });

      return NextResponse.json({ ok: true, users: usersData || [] });
    }

    if (action === "register") {
      const username = String(body.username || "").trim();
      const password = String(body.password || "");
      const email = body.email ? String(body.email).trim() : null;
      const role = ["admin", "moderator", "editor", "user"].includes(body.role) ? body.role : "user";

      if (!username || !password) {
        return NextResponse.json({ error: "Kullanici adi ve sifre zorunlu." }, { status: 400 });
      }

      const { data: created, error } = await supabase
        .from("app_users")
        .insert({
          username,
          email,
          password_hash: hashPassword(password),
          role,
          is_active: true,
        })
        .select("id, username, email, role, is_active, last_login_at, created_at")
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      return NextResponse.json({ ok: true, user: created });
    }

    if (action === "login") {
      const identifier = String(body.username || body.email || "").trim();
      const password = String(body.password || "");
      const rememberMe = Boolean(body.rememberMe);

      if (!identifier || !password) {
        return NextResponse.json({ error: "Kullanici adi/e-posta ve sifre gerekli." }, { status: 400 });
      }

      const { data: userRow } = await supabase
        .from("app_users")
        .select("id, username, email, password_hash, role, is_active")
        .or(`username.eq.${identifier},email.eq.${identifier}`)
        .maybeSingle();

      if (!userRow || !verifyPassword(password, userRow.password_hash)) {
        return NextResponse.json({ error: "Gecersiz kullanici adi veya sifre." }, { status: 401 });
      }

      if (!userRow.is_active) {
        return NextResponse.json({ error: "Hesap aktif degil." }, { status: 403 });
      }

      await supabase
        .from("app_users")
        .update({ last_login_at: new Date().toISOString() })
        .eq("id", userRow.id);

      const rawToken = crypto.randomBytes(32).toString("hex");
      const tokenHash = hashToken(rawToken);
      const ttlMs = rememberMe ? 1000 * 60 * 60 * 24 * 30 : 1000 * 60 * 60 * 24;
      const expiresAt = new Date(Date.now() + ttlMs).toISOString();

      await supabase.from("user_sessions").insert({
        user_id: userRow.id,
        token_hash: tokenHash,
        remember_me: rememberMe,
        expires_at: expiresAt,
      });

      return NextResponse.json({
        ok: true,
        token: rawToken,
        expiresAt,
        user: {
          id: userRow.id,
          username: userRow.username,
          email: userRow.email,
          role: userRow.role,
          is_active: userRow.is_active,
        },
      });
    }

    if (action === "logout") {
      const token = String(body.token || "").trim();
      if (token) {
        await supabase.from("user_sessions").delete().eq("token_hash", hashToken(token));
      }
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Gecersiz islem." }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Auth islemi basarisiz." }, { status: 500 });
  }
}
