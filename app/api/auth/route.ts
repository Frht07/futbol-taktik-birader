import { NextResponse } from "next/server";
import crypto from "crypto";
import { getSupabaseServerClient } from "@/lib/supabase/server";

const MAX_DEVICES = 3;

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(String(password)).digest("hex");
}

function makeToken(): string {
  return crypto.randomBytes(24).toString("hex");
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const action = String(body?.action || "login").trim().toLowerCase();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");
    const username = String(body?.username || body?.name || "").trim();
    const favTeam = String(body?.favTeam || "Fenerbah?e").trim();
    const deviceId = String(body?.deviceId || "").trim();
    const deviceLabel = String(body?.deviceLabel || "Taray?c? Cihaz?").trim();
    const token = String(body?.token || "").trim();

    if (action === "logout") {
      return NextResponse.json({ ok: true });
    }

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Ge?erli bir e-posta adresi girin." }, { status: 400 });
    }
    if (!password || password.length < 4) {
      return NextResponse.json({ error: "?ifre en az 4 karakter olmal?d?r." }, { status: 400 });
    }

    const effectiveDeviceId =
      deviceId || "dev-" + crypto.createHash("md5").update(email + "-" + deviceLabel).digest("hex").slice(0, 16);

    const supabase = getSupabaseServerClient();
    const pwHash = hashPassword(password);

    const { data: existingUser, error: findErr } = await supabase
      .from("app_users")
      .select("*")
      .eq("email", email)
      .maybeSingle();

    if (findErr) {
      return NextResponse.json({ error: "Veritaban? ba?lant? hatas?: " + findErr.message }, { status: 500 });
    }

    if (action === "register") {
      if (existingUser) {
        return NextResponse.json({ error: "Bu e-posta adresi zaten kay?tl?. Giri? yap?n." }, { status: 409 });
      }

      const finalName = username || email.split("@")[0];
      const initialDevices = [
        {
          deviceId: effectiveDeviceId,
          label: deviceLabel,
          lastSeen: new Date().toISOString()
        }
      ];

      const { data: created, error: insErr } = await supabase
        .from("app_users")
        .insert({
          email,
          username: finalName,
          password_hash: pwHash,
          fav_team: favTeam,
          devices: initialDevices,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select("*")
        .single();

      if (insErr) {
        return NextResponse.json({ error: "Kay?t olu?turulamad?: " + insErr.message }, { status: 500 });
      }

      return NextResponse.json({
        ok: true,
        user: {
          id: created.id,
          email: created.email,
          name: created.username,
          favTeam: created.fav_team || favTeam,
          devices: created.devices || initialDevices,
          maxDevices: MAX_DEVICES,
          token: makeToken()
        }
      });
    }

    // action === "login"
    if (!existingUser) {
      return NextResponse.json({ error: "Kay?t bulunamad?. ?nce kay?t olun." }, { status: 404 });
    }

    if (existingUser.password_hash && existingUser.password_hash !== pwHash) {
      return NextResponse.json({ error: "E-posta veya ?ifre hatal?." }, { status: 401 });
    }

    const currentDevices: Array<{ deviceId: string; label?: string; lastSeen?: string }> = Array.isArray(
      existingUser.devices
    )
      ? existingUser.devices
      : [];

    const existingIdx = currentDevices.findIndex((d) => d?.deviceId === effectiveDeviceId);
    let nextDevices = [...currentDevices];

    if (existingIdx >= 0) {
      nextDevices[existingIdx] = {
        ...nextDevices[existingIdx],
        label: deviceLabel || nextDevices[existingIdx].label,
        lastSeen: new Date().toISOString()
      };
    } else {
      if (nextDevices.length >= MAX_DEVICES) {
        return NextResponse.json(
          {
            error: `Maksimum ${MAX_DEVICES} cihazdan giri? s?n?r?na ula??ld?. Yeni cihazdan giri? i?in mevcut oturumlardan birini kapat?n.`,
            code: "MAX_DEVICES_REACHED",
            devicesCount: nextDevices.length,
            maxDevices: MAX_DEVICES
          },
          { status: 403 }
        );
      }
      nextDevices.push({
        deviceId: effectiveDeviceId,
        label: deviceLabel,
        lastSeen: new Date().toISOString()
      });
    }

    const { data: updated, error: updErr } = await supabase
      .from("app_users")
      .update({
        devices: nextDevices,
        fav_team: favTeam || existingUser.fav_team,
        updated_at: new Date().toISOString()
      })
      .eq("id", existingUser.id)
      .select("*")
      .single();

    if (updErr) {
      return NextResponse.json({ error: "Cihaz kayd? g?ncellenemedi: " + updErr.message }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      user: {
        id: updated.id,
        email: updated.email,
        name: updated.username || existingUser.username,
        favTeam: updated.fav_team || existingUser.fav_team || "Fenerbah?e",
        devices: updated.devices || nextDevices,
        maxDevices: MAX_DEVICES,
        token: token || makeToken()
      }
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Kimlik do?rulama hatas?." }, { status: 500 });
  }
}
