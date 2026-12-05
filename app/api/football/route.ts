import { NextResponse } from "next/server";

// TheSportsDB ?cretsiz v1 API (anahtar: "3" veya process.env.THESPORTSDB_KEY)
const TSDB_KEY = process.env.THESPORTSDB_KEY || "3";
const TSDB_BASE = `https://www.thesportsdb.com/api/v1/json/${TSDB_KEY}`;

const TSDB_LEAGUES: Record<string, string> = {
  "203": "4339", // Trendyol S?per Lig
  "39":  "4328", // Premier League
  "140": "4335", // La Liga
  "135": "4332", // Serie A
  "78":  "4331", // Bundesliga
  "61":  "4334", // Ligue 1
  "2":   "4480", // UEFA Champions League
  "3":   "4481", // UEFA Europa League
  "848": "5071"  // UEFA Conference League
};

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

function fixTurkishName(raw: string): string {
  const low = (raw || "").toLowerCase();
  if (low.includes("fenerbah")) return "Fenerbah?e";
  if (low.includes("besiktas") || low.includes("be?ikta?")) return "Be?ikta?";
  if (low.includes("galatasaray")) return "Galatasaray";
  if (low.includes("trabzon")) return "Trabzonspor";
  if (low.includes("basaksehir") || low.includes("ba?ak?ehir")) return "RAMS Ba?ak?ehir";
  if (low.includes("kasimpasa") || low.includes("kas?mpa?a")) return "Kas?mpa?a";
  if (low.includes("goztepe") || low.includes("g?ztepe")) return "G?ztepe";
  if (low.includes("eyup") || low.includes("ey?p")) return "Ey?pspor";
  if (low.includes("rize")) return "?aykur Rizespor";
  if (low.includes("gencler") || low.includes("gen?ler")) return "Gen?lerbirli?i";
  if (low.includes("corum") || low.includes("?orum")) return "?orum FK";
  if (low.includes("erzurum")) return "Erzurumspor FK";
  if (low.includes("amed")) return "Amed SFK";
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

async function fetchFromTheSportsDB(leagueId: string) {
  const tsdbLeagueId = TSDB_LEAGUES[leagueId];
  if (!tsdbLeagueId) return null;

  const [tableRes, eventsRes] = await Promise.all([
    fetch(`${TSDB_BASE}/lookuptable.php?l=${tsdbLeagueId}&s=2026-2027`, { next: { revalidate: 300 } }),
    fetch(`${TSDB_BASE}/eventsseason.php?id=${tsdbLeagueId}&s=2026-2027`, { next: { revalidate: 300 } })
  ]);

  const tableJson = tableRes.ok ? await tableRes.json() : { table: [] };
  const eventsJson = eventsRes.ok ? await eventsRes.json() : { events: [] };

  const rawTable = Array.isArray(tableJson?.table) ? tableJson.table : [];
  const rawEvents = Array.isArray(eventsJson?.events) ? eventsJson.events : [];

  const standings = rawTable
    .map((row: any, idx: number) => {
      const name = fixTurkishName(row?.strTeam || "Tak?m");
      return {
        rank: Number(row?.intRank) || idx + 1,
        points: Number(row?.intPoints ?? 0),
        form: normalizeFormTr(row?.strForm) || "GBGMG",
        all: {
          played: Number(row?.intPlayed ?? 0),
          win: Number(row?.intWin ?? 0),
          draw: Number(row?.intDraw ?? 0),
          lose: Number(row?.intLoss ?? 0),
          goalsFor: Number(row?.intGoalsFor ?? 0),
          goalsAgainst: Number(row?.intGoalsAgainst ?? 0),
          goalDiff: Number(row?.intGoalDifference ?? 0)
        },
        team: {
          id: row?.idTeam || idx,
          name,
          fullName: name,
          logo: row?.strBadge || row?.strTeamBadge || ""
        }
      };
    })
    .sort((a: any, b: any) => a.rank - b.rank);

  let liveCount = 0;
  const matches = rawEvents
    .slice()
    .sort((a: any, b: any) => {
      const da = new Date(`${a?.dateEvent || "2026-08-01"}T${a?.strTime || "00:00:00"}Z`).getTime();
      const db = new Date(`${b?.dateEvent || "2026-08-01"}T${b?.strTime || "00:00:00"}Z`).getTime();
      return da - db;
    })
    .map((ev: any) => {
      const isoDate = ev?.strTimestamp || `${ev?.dateEvent || "2026-12-05"}T${ev?.strTime || "17:00:00"}Z`;
      const d = new Date(isoDate);
      const displayDate = d.toLocaleDateString("tr-TR", { day: "2-digit", month: "short" });
      const timeStr = d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });

      const statusRaw = String(ev?.strStatus || "").toUpperCase();
      const hasScores = ev?.intHomeScore !== null && ev?.intHomeScore !== undefined && ev?.intHomeScore !== "";
      const isLive = ["1H", "2H", "HT", "LIVE", "IN PLAY"].some((s) => statusRaw.includes(s));
      const isFinished = !isLive && (hasScores || statusRaw === "FT" || statusRaw === "MATCH FINISHED");

      if (isLive) liveCount++;

      const homeName = fixTurkishName(ev?.strHomeTeam || "Ev Sahibi");
      const awayName = fixTurkishName(ev?.strAwayTeam || "Deplasman");
      const homeGoals = isFinished || isLive ? Number(ev?.intHomeScore ?? 0) : null;
      const awayGoals = isFinished || isLive ? Number(ev?.intAwayScore ?? 0) : null;

      return {
        isLive,
        fixture: {
          id: ev?.idEvent,
          date: isoDate,
          displayDate,
          time: timeStr,
          state: isLive ? "in" : isFinished ? "post" : "pre",
          status: {
            short: isLive ? "CANLI" : isFinished ? "MS" : timeStr,
            elapsed: null
          },
          venue: { name: ev?.strVenue || "Stadyum" },
          referee: "Resmi M?sabaka"
        },
        league: {
          name: ev?.strLeague || "Lig",
          round: ev?.intRound ? `${ev.intRound}. Hafta` : "2026-2027 Sezonu"
        },
        teams: {
          home: { id: ev?.idHomeTeam, name: homeName, logo: ev?.strHomeTeamBadge || "" },
          away: { id: ev?.idAwayTeam, name: awayName, logo: ev?.strAwayTeamBadge || "" }
        },
        goals: { home: homeGoals, away: awayGoals },
        score: isFinished || isLive ? `${homeGoals} - ${awayGoals}` : timeStr
      };
    });

  return { season: "2026-2027", liveCount, standings, matches, topScorers: [], news: [] };
}

async function fetchFromEspnFallback(leagueId: string) {
  const espnSlug = ESPN_LEAGUES[leagueId] || "tur.1";
  const [sbRes, winRes, stRes] = await Promise.all([
    fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${espnSlug}/scoreboard`, { cache: "no-store" }),
    fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${espnSlug}/scoreboard?dates=20261101-20270131&limit=120`, { cache: "no-store" }),
    fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${espnSlug}/standings`, { cache: "no-store" })
  ]);

  const sbJson = sbRes.ok ? await sbRes.json() : { events: [] };
  const winJson = winRes.ok ? await winRes.json() : { events: [] };
  const stJson = stRes.ok ? await stRes.json() : null;

  const eventMap = new Map<string, any>();
  for (const ev of [...(winJson?.events || []), ...(sbJson?.events || [])]) {
    if (ev?.id) eventMap.set(String(ev.id), ev);
  }

  let liveCount = 0;
  const matches = Array.from(eventMap.values())
    .sort((a: any, b: any) => new Date(a?.date || 0).getTime() - new Date(b?.date || 0).getTime())
    .slice(0, 120)
    .map((ev: any) => {
      const comp = ev?.competitions?.[0];
      const homeComp = comp?.competitors?.find((c: any) => c.homeAway === "home");
      const awayComp = comp?.competitors?.find((c: any) => c.homeAway === "away");
      const state = ev?.status?.type?.state || "pre";
      if (state === "in") liveCount++;

      const d = new Date(ev?.date || Date.now());
      const displayDate = d.toLocaleDateString("tr-TR", { day: "2-digit", month: "short" });
      const timeStr = d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
      const homeName = fixTurkishName(homeComp?.team?.shortDisplayName || homeComp?.team?.name || "");
      const awayName = fixTurkishName(awayComp?.team?.shortDisplayName || awayComp?.team?.name || "");
      const homeGoals = state === "pre" ? null : Number(homeComp?.score ?? 0);
      const awayGoals = state === "pre" ? null : Number(awayComp?.score ?? 0);

      return {
        isLive: state === "in",
        fixture: {
          id: ev?.id,
          date: ev?.date || new Date().toISOString(),
          displayDate,
          time: timeStr,
          state,
          status: {
            short: state === "in" ? (ev?.status?.displayClock || "CANLI") : state === "post" ? "MS" : timeStr,
            elapsed: state === "in" ? ev?.status?.displayClock : null
          },
          venue: { name: comp?.venue?.fullName || "Stadyum" },
          referee: "Resmi M?sabaka"
        },
        league: { name: sbJson?.leagues?.[0]?.name || "Lig", round: "2026-2027 Sezonu" },
        teams: {
          home: { id: homeComp?.team?.id, name: homeName, logo: homeComp?.team?.logo || "" },
          away: { id: awayComp?.team?.id, name: awayName, logo: awayComp?.team?.logo || "" }
        },
        goals: { home: homeGoals, away: awayGoals },
        score: state === "pre" ? timeStr : `${homeGoals ?? 0} - ${awayGoals ?? 0}`
      };
    });

  const rawEntries = stJson?.children?.[0]?.standings?.entries || stJson?.standings?.entries || [];
  const standings = rawEntries.map((entry: any, idx: number) => {
    const stats = entry?.stats || [];
    const getStat = (name: string) => stats.find((s: any) => s.name === name)?.value ?? 0;
    const cleanName = fixTurkishName(entry?.team?.shortDisplayName || entry?.team?.displayName || "Tak?m");
    return {
      rank: Number(getStat("rank")) || idx + 1,
      points: Number(getStat("points")),
      form: "GBGMG",
      all: {
        played: Number(getStat("gamesPlayed")),
        win: Number(getStat("wins")),
        draw: Number(getStat("ties")),
        lose: Number(getStat("losses")),
        goalsFor: Number(getStat("pointsFor")),
        goalsAgainst: Number(getStat("pointsAgainst")),
        goalDiff: Number(getStat("pointDifferential"))
      },
      team: {
        id: entry?.team?.id || idx,
        name: cleanName,
        fullName: cleanName,
        logo: entry?.team?.logos?.[0]?.href || ""
      }
    };
  });

  return { season: "2026-2027", liveCount, standings, matches, topScorers: [], news: [] };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const leagueId = searchParams.get("league") || "203";

  try {
    const tsdbData = await fetchFromTheSportsDB(leagueId);
    const espnData = (!tsdbData || tsdbData.standings.length === 0 || tsdbData.matches.length === 0)
      ? await fetchFromEspnFallback(leagueId)
      : null;

    const standings = (tsdbData?.standings && tsdbData.standings.length > 0)
      ? tsdbData.standings
      : (espnData?.standings || []);

    const matches = (tsdbData?.matches && tsdbData.matches.length > 0)
      ? tsdbData.matches
      : (espnData?.matches || []);

    const liveCount = Math.max(tsdbData?.liveCount || 0, espnData?.liveCount || 0);

    return NextResponse.json({
      season: "2026-2027",
      liveCount,
      standings,
      matches,
      topScorers: [],
      news: []
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Veri al?namad?.", standings: [], matches: [], liveCount: 0 },
      { status: 500 }
    );
  }
}
