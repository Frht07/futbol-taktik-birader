import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const kind = searchParams.get("kind") || "all";
    const userId = searchParams.get("userId");
    const supabase = getSupabaseServerClient();

    const result: Record<string, any> = {};

    if (kind === "all" || kind === "posts") {
      const { data: posts, error: postsErr } = await supabase
        .from("forum_posts")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);

      if (postsErr) {
        return NextResponse.json({ error: postsErr.message }, { status: 500 });
      }
      result.posts = posts || [];
    }

    if (kind === "all" || kind === "tactics") {
      let query = supabase
        .from("saved_tactics")
        .select("*")
        .order("updated_at", { ascending: false })
        .limit(100);

      if (userId) {
        query = query.eq("user_id", userId);
      }

      const { data: tactics, error: tacticsErr } = await query;
      if (tacticsErr) {
        return NextResponse.json({ error: tacticsErr.message }, { status: 500 });
      }
      result.tactics = tactics || [];
    }

    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Topluluk verileri alinamadi." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const entity = body.entity; // "post" | "tactic"
    const supabase = getSupabaseServerClient();

    if (entity === "post") {
      const title = String(body.title || "").trim();
      const content = String(body.content || "").trim();
      if (!title && !content) {
        return NextResponse.json({ error: "Baslik veya icerik gerekli." }, { status: 400 });
      }

      const payload = {
        id: body.id ? String(body.id) : undefined,
        user_id: body.user_id ? String(body.user_id) : null,
        author_name: String(body.author_name || "Anonim"),
        author_role: String(body.author_role || "Üye"),
        category: String(body.category || "Genel"),
        title: title || "Paylaşım",
        content,
        formation: body.formation ? String(body.formation) : null,
        tags: Array.isArray(body.tags) ? body.tags : [],
        likes_count: Number(body.likes_count || 0),
        comments: Array.isArray(body.comments) ? body.comments : [],
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from("forum_posts")
        .upsert(payload, { onConflict: "id" })
        .select()
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      return NextResponse.json({ ok: true, post: data });
    }

    if (entity === "tactic") {
      const name = String(body.name || body.title || "").trim();
      if (!name) {
        return NextResponse.json({ error: "Taktik adi zorunlu." }, { status: 400 });
      }

      const payload = {
        id: body.id ? String(body.id) : undefined,
        user_id: body.user_id ? String(body.user_id) : null,
        author_name: String(body.author_name || "Anonim"),
        name,
        formation: String(body.formation || "4-3-3"),
        notes: body.notes ? String(body.notes) : "",
        board_state: body.board_state ?? body.tactic_data ?? {},
        is_public: typeof body.is_public === "boolean" ? body.is_public : true,
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from("saved_tactics")
        .upsert(payload, { onConflict: "id" })
        .select()
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      return NextResponse.json({ ok: true, tactic: data });
    }

    return NextResponse.json({ error: "Gecersiz entity turu." }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Kayit islemi basarisiz." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const entity = searchParams.get("entity");
    const id = searchParams.get("id");
    if (!id || (entity !== "post" && entity !== "tactic")) {
      return NextResponse.json({ error: "Gecersiz silme parametresi." }, { status: 400 });
    }

    const supabase = getSupabaseServerClient();
    const table = entity === "post" ? "forum_posts" : "saved_tactics";
    const { error } = await supabase.from(table).delete().eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Silme islemi basarisiz." }, { status: 500 });
  }
}
