import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = Math.min(Math.max(Number(searchParams.get("limit") || 50), 1), 200);
    const supabase = getSupabaseServerClient();

    const { data, error } = await supabase
      .from("traffic_events")
      .select("id, visitor_id, session_id, user_id, username, event_type, page_path, referrer, user_agent, created_at")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const fiveMinAgo = Date.now() - 5 * 60 * 1000;
    const activeVisitors = new Set(
      (data || [])
        .filter((row: any) => new Date(row.created_at).getTime() >= fiveMinAgo)
        .map((row: any) => row.visitor_id || row.session_id || row.id)
    );

    return NextResponse.json({
      activeCount: activeVisitors.size,
      totalRecent: (data || []).length,
      events: data || [],
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Trafik verisi alinamadi." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const supabase = getSupabaseServerClient();

    const payload = {
      visitor_id: body.visitor_id ? String(body.visitor_id).slice(0, 120) : null,
      session_id: body.session_id ? String(body.session_id).slice(0, 120) : null,
      user_id: body.user_id ? String(body.user_id).slice(0, 120) : null,
      username: body.username ? String(body.username).slice(0, 120) : null,
      event_type: body.event_type ? String(body.event_type).slice(0, 60) : "pageview",
      page_path: body.page_path ? String(body.page_path).slice(0, 300) : "/",
      referrer: body.referrer ? String(body.referrer).slice(0, 300) : null,
      user_agent: req.headers.get("user-agent")?.slice(0, 300) || null,
    };

    const { data, error } = await supabase
      .from("traffic_events")
      .insert(payload)
      .select("id, created_at")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, event: data });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Trafik olayi kaydedilemedi." }, { status: 500 });
  }
}
