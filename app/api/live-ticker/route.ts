import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";

const DEFAULT_SETTINGS = {
  id: 1,
  site_name: process.env.NEXT_PUBLIC_SITE_NAME || "Futbol Taktik Birader",
  live_ticker_text: "Yeni g?ncelleme yay?nda: 2026-2027 canl? skorlar, taktik tahtas? ve herkese a??k forum aktif!",
  ticker_active: true,
  ticker_badge: "G?NCEL",
  announcement_version: "v2.0"
};

export async function GET() {
  try {
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json(DEFAULT_SETTINGS);
    }

    return NextResponse.json({
      ...DEFAULT_SETTINGS,
      ...data,
      site_name: data.site_name || DEFAULT_SETTINGS.site_name,
      live_ticker_text: data.live_ticker_text || DEFAULT_SETTINGS.live_ticker_text
    });
  } catch {
    return NextResponse.json(DEFAULT_SETTINGS);
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const supabase = getSupabaseServerClient();

    const patch: Record<string, any> = {
      id: 1,
      updated_at: new Date().toISOString()
    };

    if (typeof body?.site_name === "string" && body.site_name.trim()) {
      patch.site_name = body.site_name.trim();
    }
    if (typeof body?.live_ticker_text === "string" && body.live_ticker_text.trim()) {
      patch.live_ticker_text = body.live_ticker_text.trim();
    }
    if (typeof body?.ticker_badge === "string" && body.ticker_badge.trim()) {
      patch.ticker_badge = body.ticker_badge.trim();
    }
    if (typeof body?.updated_by === "string") {
      patch.updated_by = body.updated_by;
    }

    const { data, error } = await supabase
      .from("site_settings")
      .upsert(patch, { onConflict: "id" })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, settings: data });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Ayar g?ncellenemedi." }, { status: 500 });
  }
}
