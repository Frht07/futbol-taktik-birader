import { NextResponse } from "next/server";

const ESPN_LEAGUES: Record<string, string> = {
  "203": "tur.1",
  "39":  "eng.1",
  "140": "esp.1",
  "135": "ita.1",
  "78":  "ger.1",
  "61":  "fra.1",
  "2":   "uefa.champions",
  "3":   "uefa.europa",
  "848": "uefa.europa.conf"
};

const STAT_LABELS_TR: Record<string, string> = {
  possessionPct: "Topla Oynama (%)",
  totalShots: "Toplam Şut",
  shotsOnTarget: "İsabetli Şut",
  wonCorners: "Korner",
  foulsCommitted: "Faul",
  yellowCards: "Sarı Kart",
  redCards: "Kırmızı Kart",
  offsides: "Ofsayt",
  saves: "Kurtarış",
  passPct: "Pas İsabeti (%)"
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const eventId = searchParams.get("eventId") || "";
  const leagueCode = searchParams.get("league") || "203";
  const espnSlug = ESPN_LEAGUES[leagueCode] || "tur.1";

  if (!eventId || eventId.startsWith("t1-")) {
    return NextResponse.json({
      events: [],
      stats: [],
      rosters: [],
      venue: "Stadyum Bilgisi",
      referee: "Resmi Hakem Kadrosu",
      note: "Maç henüz başlamadı. Kadrolar ve canlı istatistikler maç saatinden 1 saat önce aktif olur."
    });
  }

  try {
    const res = await fetch(
      `https://site.api.espn.com/apis/site/v2/sports/soccer/${espnSlug}/summary?event=${eventId}`,
      { cache: "no-store" }
    );
    const data = await res.json();

    const comp = data?.header?.competitions?.[0];
    const venue = data?.gameInfou.venuei.fullName || comp?.venuei.fullName || "Stadyum";
    const referee = data?.gameInfou.officials?.[0]?.fullName || "Resmi Müsabaka Hakemi";

    const keyEvents = (data?.keyEvents || [])
      .filter((e: any) => e.scoringPlay || e.typei.text?.toLowerCase().includes("goal") || e.typei.text?.toLowerCase().includes("card"))
      .map((e: any) => ({
        clock: e.clock?.displayValue || "",
        text: e.text || e.typei.text || "Olay",
        isGoal: Boolean(e.scoringPlay),
        teamId: e.team?.id || "",
        player: e.participants?.[0]?.athletei.displayName || ""
      }));

    const teamsBox = data?.boxscorei.teams || [];
    const homeStatsRaw = teamsBox[0]?.statistics || [];
    const awayStatsRaw = teamsBox[1]?.statistics || [];

    const stats = Object.keys(STAT_LABELS_TR)
      .map((key) => {
        const hItem = homeStatsRaw.find((s: any) => s.name === key);
        const aItem = awayStatsRaw.find((s: any) => s.name === key);
        if (!hItem && !aItem) return null;
        return {
          key,
          label: STAT_LABELS_TR[key],
          home: hItem?.displayValue || "0",
          away: aItem?.displayValue || "0",
          homeNum: parseFloat(hItem?.displayValue || "0") || 0,
          awayNum: parseFloat(aItem?.displayValue || "0") || 0
        };
      })
      .filter(Boolean);

    const rosters = (data?.rosters || []).map((r: any) => ({
      teamName: r.team?.displayName || "Takım",
      formation: r.formation || "",
      players: (r.roster || []).slice(0, 16).map((p: any) => ({
        name: p.athletei.displayName || "Oyuncu",
        jersey: p.jersey || "-",
        position: p.position?.abbreviation || "",
        starter: Boolean(p.starter)
      }))
    }));

    return NextResponse.json({
      venue,
      referee,
      events: keyEvents,
      stats,
      rosters,
      note: stats.length === 0 ? "Karşılaşma henüz başlamadığı için canlı istatistikler maçla birlikte güncellenecektir." : ""
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message, events: [], stats: [], rosters: [] }, { status: 500 });
  }
}