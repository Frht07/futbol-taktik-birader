import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("id, live_ticker_text, ticker_active, ticker_badge, updated_by, updated_at")
      .eq("id", 1)
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Canli akis verisi alinamadi." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const text = typeof body.live_ticker_text === "string" ? body.live_ticker_text.trim() : "";
    const active = typeof body.ticker_active === "boolean" ? body.ticker_active : true;
    const badge = typeof body.ticker_badge === "string" && body.ticker_badge.trim()
      ? body.ticker_badge.trim()
      : "CANLI";
    const updatedBy = typeof body.updated_by === "string" ? body.updated_by.trim() : "Admin";

    if (!text) {
      return NextResponse.json({ error: "Canli akis metni bos olamaz." }, { status: 400 });
    }

    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from("site_settings")
      .upsert(
        {
          id: 1,
          live_ticker_text: text,
          ticker_active: active,
          ticker_badge: badge,
          updated_by: updatedBy,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      )
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Canli akis guncellenemedi." },
      { status: 500 }
    );
  }
}
