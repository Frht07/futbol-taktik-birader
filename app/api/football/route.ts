import { NextResponse } from "next/server";

const API_BASE = "https://v3.football.api-sports.io";

const TR_TEAM_MAP: Record<string, string> = {
  "645": "Galatasaray",
  "611": "Fenerbah?e",
  "549": "Be?ikta?",
  "994": "Trabzonspor",
  "564": "Ba?ak?ehir",
  "1003": "Kas?mpa?a",
  "3573": "Alanyaspor",
  "3575": "Konyaspor",
  "3578": "Rizespor",
  "3580": "Sivasspor",
  "3574": "Antalyaspor",
  "3579": "Gaziantep FK",
  "3583": "Kayserispor",
  "3576": "Hatayspor",
  "3586": "Adana Demirspor",
  "1004": "G?ztepe",
  "3584": "Ey?pspor",
  "3582": "Bodrum FK",
  "3585": "Samsunspor"
};

function fixTurkishTeam(id: string | number | undefined, raw: string): string {
  const key = String(id || "");
  if (TR_TEAM_MAP[key]) return TR_TEAM_MAP[key];
  const low = (raw || "").toLowerCase();
  if (low.includes("fenerbah")) return "Fenerbah?e";
  if (low.includes("besiktas") || low.includes("be?ikta?")) return "Be?ikta?";
  if (low.includes("galatasaray")) return "Galatasaray";
  if (low.includes("trabzon")) return "Trabzonspor";
  if (low.includes("basaksehir") || low.includes("ba?ak?ehir")) return "Ba?ak?ehir";
  if (low.includes("kasimpasa") || low.includes("kas?mpa?a")) return "Kas?mpa?a";
  if (low.includes("goztepe") || low.includes("g?ztepe")) return "G?ztepe";
  if (low.includes("eyup") || low.includes("ey?p")) return "Ey?pspor";
  if (low.includes("rize")) return "?aykur Rizespor";
  return raw || "Tak?m";
}

function normalizeFormTr(rawForm: any): string {
  const str = String(rawForm || "").trim().toUpperCase();
  if (!str) return "";
  return str
    .split("")
    .filter((ch) => ["W", "D", "L", "G", "B", "M"].includes(ch))
    .map((ch) => (ch === "W" ? "G" : ch === "D" ? "B" : ch === "L" ? "M" : ch))
    .slice(-5)
    .join("");
}

async function fetchLeaguePayload(leagueId: string, season: string, headers: HeadersInit) {
  const [standingsRes, fixturesRes] = await Promise.all([
    fetch(`${API_BASE}/standings?league=${encodeURIComponent(leagueId)}&season=${encodeURIComponent(season)}`, {
      headers,
      cache: "no-store"
    }),
    fetch(`${API_BASE}/fixtures?league=${encodeURIComponent(leagueId)}&season=${encodeURIComponent(season)}`, {
      headers,
      cache: "no-store"
    })
  ]);

  const standingsJson = await standingsRes.json();
  const fixturesJson = await fixturesRes.json();

  const apiError =
    (standingsJson?.errors && Object.keys(standingsJson.errors).length > 0 && JSON.stringify(standingsJson.errors)) ||
    (fixturesJson?.errors && Object.keys(fixturesJson.errors).length > 0 && JSON.stringify(fixturesJson.errors)) ||
    "";

  const rawTable =
    standingsJson?.response?.[0]?.league?.standings?.[0] ||
    standingsJson?.response?.[0]?.league?.standings?.flat() ||
    [];

  const rawFixtures = Array.isArray(fixturesJson?.response) ? fixturesJson.response : [];

  return {
    apiError,
    rawTable: Array.isArray(rawTable) ? rawTable : [],
    rawFixtures,
    leagueName: standingsJson?.response?.[0]?.league?.name || rawFixtures?.[0]?.league?.name || "Lig"
  };
}

export async function GET(request: Request) {
  const apiKey = process.env.FOOTBALL_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "FOOTBALL_API_KEY ortam de?i?keni tan?ml? de?il.", standings: [], matches: [], liveCount: 0 },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(request.url);
  const leagueId = searchParams.get("league") || "203";
  const requestedSeason = searchParams.get("season") || "2026";

  const headers: HeadersInit = {
    "x-apisports-key": apiKey,
    Accept: "application/json"
  };

  try {
    let activeSeason = requestedSeason;
    let payload = await fetchLeaguePayload(leagueId, activeSeason, headers);

    if (payload.apiError) {
      return NextResponse.json(
        { error: `API-Football hatas?: ${payload.apiError}`, standings: [], matches: [], liveCount: 0 },
        { status: 502 }
      );
    }

    if (payload.rawTable.length === 0 && payload.rawFixtures.length === 0 && requestedSeason === "2026") {
      const fallbackPayload = await fetchLeaguePayload(leagueId, "2025", headers);
      if (!fallbackPayload.apiError && (fallbackPayload.rawTable.length > 0 || fallbackPayload.rawFixtures.length > 0)) {
        activeSeason = "2025";
        payload = fallbackPayload;
      }
    }

    const standings = payload.rawTable.map((row: any, idx: number) => {
      const tId = row?.team?.id;
      const tName = fixTurkishTeam(tId, row?.team?.name || "Tak?m");
      const allObj = row?.all || {};
      const goalsObj = allObj?.goals || {};

      return {
        rank: Number(row?.rank) || idx + 1,
        points: Number(row?.points ?? 0),
        form: normalizeFormTr(row?.form) || "GBGMG",
        all: {
          played: Number(allObj?.played ?? 0),
          win: Number(allObj?.win ?? 0),
          draw: Number(allObj?.draw ?? 0),
          lose: Number(allObj?.lose ?? 0),
          goalsFor: Number(goalsObj?.for ?? 0),
          goalsAgainst: Number(goalsObj?.against ?? 0),
          goalDiff: Number(row?.goalsDiff ?? (Number(goalsObj?.for ?? 0) - Number(goalsObj?.against ?? 0)))
        },
        team: {
          id: tId || idx,
          name: tName,
          fullName: tName,
          logo: row?.team?.logo || ""
        }
      };
    });

    let liveCount = 0;
    const matches = payload.rawFixtures
      .slice()
      .sort((a: any, b: any) => new Date(a?.fixture?.date || 0).getTime() - new Date(b?.fixture?.date || 0).getTime())
      .map((item: any) => {
        const fix = item?.fixture || {};
        const statusShort = String(fix?.status?.short || "NS").toUpperCase();
        const isLive = ["1H", "2H", "HT", "ET", "P", "LIVE", "BT"].includes(statusShort);
        const isFinished = ["FT", "AET", "PEN"].includes(statusShort);

        if (isLive) liveCount++;

        const d = new Date(fix?.date || Date.now());
        const displayDate = d.toLocaleDateString("tr-TR", { day: "2-digit", month: "short" });
        const timeStr = d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });

        const homeName = fixTurkishTeam(item?.teams?.home?.id, item?.teams?.home?.name || "Ev Sahibi");
        const awayName = fixTurkishTeam(item?.teams?.away?.id, item?.teams?.away?.name || "Deplasman");
        const homeGoals = statusShort === "NS" ? null : (item?.goals?.home ?? null);
        const awayGoals = statusShort === "NS" ? null : (item?.goals?.away ?? null);

        return {
          isLive,
          fixture: {
            id: fix?.id,
            date: fix?.date || new Date().toISOString(),
            displayDate,
            time: timeStr,
            state: isLive ? "in" : isFinished ? "post" : "pre",
            status: {
              short: isLive ? (fix?.status?.elapsed ? `${fix.status.elapsed}'` : statusShort) : isFinished ? "MS" : timeStr,
              elapsed: fix?.status?.elapsed ?? null
            },
            venue: { name: fix?.venue?.name || "Stadyum" },
            referee: fix?.referee || "Resmi M?sabaka"
          },
          league: {
            name: item?.league?.name || payload.leagueName,
            round: item?.league?.round || `${activeSeason} Sezonu`
          },
          teams: {
            home: {
              id: item?.teams?.home?.id,
              name: homeName,
              logo: item?.teams?.home?.logo || ""
            },
            away: {
              id: item?.teams?.away?.id,
              name: awayName,
              logo: item?.teams?.away?.logo || ""
            }
          },
          goals: {
            home: homeGoals,
            away: awayGoals
          },
          score: statusShort === "NS" ? timeStr : `${homeGoals ?? 0} - ${awayGoals ?? 0}`
        };
      });

    return NextResponse.json({
      season: `${activeSeason}-${Number(activeSeason) + 1}`,
      liveCount,
      standings,
      matches,
      topScorers: [],
      news: []
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "API ba?lant?s? ba?ar?s?z.", standings: [], matches: [], liveCount: 0 },
      { status: 500 }
    );
  }
}
