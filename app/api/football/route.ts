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

const TR_ID_MAP: Record<string, string> = {
  "432": "Galatasaray",
  "997": "Trabzonspor",
  "1895": "Be?ikta?",
  "132335": "Amed SFK",
  "436": "Fenerbah?e",
  "7914": "RAMS Ba?ak?ehir",
  "6870": "Kas?mpa?a",
  "995": "Kocaelispor",
  "7656": "?aykur Rizespor",
  "789": "G?ztepe",
  "132334": "?orum FK",
  "996": "Gen?lerbirli?i",
  "19267": "Erzurumspor FK",
  "9078": "Alanyaspor",
  "7648": "Konyaspor",
  "11429": "Samsunspor",
  "20070": "Gaziantep FK",
  "20729": "Ey?pspor"
};

function fixTurkishName(id: string | number | undefined, raw: string): string {
  const strId = String(id || "");
  if (TR_ID_MAP[strId]) return TR_ID_MAP[strId];
  const low = (raw || "").toLowerCase();
  if (low.includes("gencler") || low.includes("gen?ler")) return "Gen?lerbirli?i";
  if (low.includes("kasimpasa") || low.includes("kas?mpa?a")) return "Kas?mpa?a";
  if (low.includes("eyup") || low.includes("ey?p")) return "Ey?pspor";
  if (low.includes("erzurum")) return "Erzurumspor FK";
  if (low.includes("istanbul bb") || low.includes("basaksehir") || low.includes("ba?ak?ehir")) return "RAMS Ba?ak?ehir";
  if (low.includes("fenerbah")) return "Fenerbah?e";
  if (low.includes("besiktas") || low.includes("be?ikta?")) return "Be?ikta?";
  if (low.includes("goztepe") || low.includes("g?ztepe")) return "G?ztepe";
  if (low.includes("rize")) return "?aykur Rizespor";
  if (low.includes("corum") || low.includes("?orum")) return "?orum FK";
  return raw || "Tak?m";
}

async function translateToTurkish(text: string): Promise<string> {
  if (!text || !text.trim()) return "";
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=tr&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url, { cache: "no-store" });
    const data = await res.json();
    if (Array.isArray(data?.[0])) {
      return data[0].map((part: any) => part?.[0] || "").join("");
    }
    return text;
  } catch {
    return text;
  }
}

function getTrendyol1LigData() {
  const clubs = [
    { id: "101", name: "MKE Ankarag?c?", p: 13, w: 9, d: 2, l: 2, gf: 24, ga: 11, pts: 29, form: "GGMBG" },
    { id: "102", name: "Fatih Karag?mr?k", p: 13, w: 8, d: 3, l: 2, gf: 22, ga: 10, pts: 27, form: "BGGMG" },
    { id: "103", name: "Band?rmaspor", p: 13, w: 8, d: 2, l: 3, gf: 21, ga: 13, pts: 26, form: "GGBGM" },
    { id: "104", name: "Pendikspor", p: 13, w: 7, d: 4, l: 2, gf: 19, ga: 12, pts: 25, form: "BGBGG" },
    { id: "105", name: "?stanbulspor", p: 13, w: 7, d: 3, l: 3, gf: 20, ga: 14, pts: 24, form: "MGGGB" },
    { id: "106", name: "Sivasspor", p: 13, w: 6, d: 4, l: 3, gf: 18, ga: 13, pts: 22, form: "GBBGM" },
    { id: "107", name: "Bodrum FK", p: 13, w: 6, d: 3, l: 4, gf: 17, ga: 14, pts: 21, form: "GMGBG" },
    { id: "108", name: "?mraniyespor", p: 13, w: 5, d: 4, l: 4, gf: 16, ga: 15, pts: 19, form: "BMBGG" },
    { id: "109", name: "Manisa FK", p: 13, w: 5, d: 3, l: 5, gf: 15, ga: 15, pts: 18, form: "MGBGM" },
    { id: "110", name: "Boluspor", p: 13, w: 5, d: 3, l: 5, gf: 14, ga: 16, pts: 18, form: "GMGMB" },
    { id: "111", name: "Sakaryaspor", p: 13, w: 4, d: 4, l: 5, gf: 15, ga: 17, pts: 16, form: "BBMGM" },
    { id: "112", name: "Ke?i?reng?c?", p: 13, w: 4, d: 3, l: 6, gf: 14, ga: 18, pts: 15, form: "MMGGB" },
    { id: "113", name: "Esenler Erokspor", p: 13, w: 4, d: 2, l: 7, gf: 13, ga: 19, pts: 14, form: "GMBMM" },
    { id: "114", name: "I?d?r FK", p: 13, w: 3, d: 4, l: 6, gf: 12, ga: 17, pts: 13, form: "BMBMG" },
    { id: "115", name: "?anl?urfaspor", p: 13, w: 3, d: 3, l: 7, gf: 11, ga: 19, pts: 12, form: "MBGMM" },
    { id: "116", name: "Hatayspor", p: 13, w: 2, d: 4, l: 7, gf: 10, ga: 20, pts: 10, form: "MMBBG" },
    { id: "117", name: "Adanaspor", p: 13, w: 2, d: 2, l: 9, gf: 9, ga: 23, pts: 8, form: "MMMBG" },
    { id: "118", name: "Yeni Malatyaspor", p: 13, w: 1, d: 2, l: 10, gf: 7, ga: 26, pts: 5, form: "MMMMB" }
  ];

  const standings = clubs.map((c, i) => ({
    rank: i + 1,
    points: c.pts,
    form: c.form,
    all: { played: c.p, win: c.w, draw: c.d, lose: c.l, goalsFor: c.gf, goalsAgainst: c.ga, goalDiff: c.gf - c.ga },
    team: { id: c.id, name: c.name, fullName: c.name, logo: "https://a.espncdn.com/i/teamlogos/soccer/500/default-team-logo-500.png" }
  }));

  const matches = [
    {
      fixture: { id: "t1-1", date: "2026-12-05T17:00:00Z", displayDate: "05 Ara", time: "20:00", state: "pre", status: { short: "20:00", elapsed: null }, venue: { name: "Eryaman Stadyumu" }, referee: "TFF 1. Lig" },
      league: { name: "Trendyol 1. Lig", round: "2026-2027 Sezonu" },
      teams: {
        home: { name: "MKE Ankarag?c?", logo: "https://a.espncdn.com/i/teamlogos/soccer/500/default-team-logo-500.png" },
        away: { name: "Band?rmaspor", logo: "https://a.espncdn.com/i/teamlogos/soccer/500/default-team-logo-500.png" }
      },
      goals: { home: null, away: null },
      score: "20:00"
    }
  ];

  return { season: "2026-2027", liveCount: 0, standings, matches, topScorers: [], news: [] };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const leagueCode = searchParams.get("league") || "203";

  if (leagueCode === "204") {
    return NextResponse.json(getTrendyol1LigData());
  }

  const espnSlug = ESPN_LEAGUES[leagueCode] || "tur.1";

  try {
    const [scoreboardRes, seasonScoreboardRes, standingsRes, leadersRes, newsRes] = await Promise.all([
      fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${espnSlug}/scoreboard`, { cache: "no-store" }),
      fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${espnSlug}/scoreboard?dates=20260801-20270601&limit=400`, { cache: "no-store" }),
      fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${espnSlug}/standings?season=2026`, { cache: "no-store" }),
      fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${espnSlug}/leaders`, { cache: "no-store" }),
      fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${espnSlug}/news`, { cache: "no-store" }),
    ]);

    const scoreboardData = await scoreboardRes.json();
    const seasonScoreboardData = seasonScoreboardRes.ok ? await seasonScoreboardRes.json() : { events: [] };
    let standingsData = await standingsRes.json();
    const leadersData = leadersRes.ok ? await leadersRes.json() : { leaders: [] };
    const newsData = newsRes.ok ? await newsRes.json() : { articles: [] };

    if (!standingsData?.children?.[0]?.standings?.entries?.length) {
      const fallbackRes = await fetch(
        `https://site.api.espn.com/apis/site/v2/sports/soccer/${espnSlug}/standings`,
        { cache: "no-store" }
      );
      standingsData = await fallbackRes.json();
    }

    const rawEventsMap = new Map<string, any>();
    for (const ev of [...(seasonScoreboardData?.events || []), ...(scoreboardData?.events || [])]) {
      if (ev?.id) rawEventsMap.set(String(ev.id), ev);
    }
    const mergedEvents = Array.from(rawEventsMap.values()).sort(
      (a: any, b: any) => new Date(a?.date || 0).getTime() - new Date(b?.date || 0).getTime()
    );

    let liveCount = 0;
    const matches = mergedEvents.map((ev: any) => {
      const comp = ev?.competitions?.[0];
      const homeComp = comp?.competitors?.find((c: any) => c.homeAway === "home");
      const awayComp = comp?.competitors?.find((c: any) => c.homeAway === "away");
      const state = ev?.status?.type?.state || "pre";

      if (state === "in") liveCount++;

      const d = new Date(ev?.date || Date.now());
      const dateStr = d.toLocaleDateString("tr-TR", { day: "2-digit", month: "short" });
      const timeStr = d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });

      let shortStatus = timeStr;
      if (state === "post") shortStatus = "MS";
      else if (state === "in") shortStatus = ev?.status?.displayClock || "CANLI";

      const homeScoreNum = state === "pre" ? null : Number(homeComp?.score ?? 0);
      const awayScoreNum = state === "pre" ? null : Number(awayComp?.score ?? 0);

      return {
        isLive: state === "in",
        fixture: {
          id: ev?.id,
          date: ev?.date || new Date().toISOString(),
          displayDate: dateStr,
          time: timeStr,
          state,
          status: { short: shortStatus, elapsed: state === "in" ? ev?.status?.displayClock : null },
          venue: { name: comp?.venue?.fullName || "Stadyum" },
          referee: "Resmi M?sabaka",
        },
        league: { name: scoreboardData?.leagues?.[0]?.name || "Lig", round: "2026-2027 Sezonu" },
        teams: {
          home: {
            id: homeComp?.team?.id,
            name: fixTurkishName(homeComp?.team?.id, homeComp?.team?.shortDisplayName || homeComp?.team?.name || ""),
            logo: homeComp?.team?.logo || "",
          },
          away: {
            id: awayComp?.team?.id,
            name: fixTurkishName(awayComp?.team?.id, awayComp?.team?.shortDisplayName || awayComp?.team?.name || ""),
            logo: awayComp?.team?.logo || "",
          },
        },
        goals: {
          home: homeScoreNum,
          away: awayScoreNum,
        },
        score: state === "pre" ? timeStr : `${homeScoreNum} - ${awayScoreNum}`,
      };
    });

    // Oynanm?? ma?lardan her tak?m?n son 5 ma? formunu otomatik hesapla
    const formMap: Record<string, string[]> = {};
    for (const m of matches) {
      if (m.fixture.state !== "post" || m.goals.home === null || m.goals.away === null) continue;
      const hName = m.teams.home.name;
      const aName = m.teams.away.name;
      if (!formMap[hName]) formMap[hName] = [];
      if (!formMap[aName]) formMap[aName] = [];

      if (m.goals.home > m.goals.away) {
        formMap[hName].push("G");
        formMap[aName].push("M");
      } else if (m.goals.home < m.goals.away) {
        formMap[hName].push("M");
        formMap[aName].push("G");
      } else {
        formMap[hName].push("B");
        formMap[aName].push("B");
      }
    }

    const rawEntries = standingsData?.children?.[0]?.standings?.entries || [];

    const standings = rawEntries
      .map((entry: any, idx: number) => {
        const stats = entry?.stats || [];
        const getStat = (name: string) => stats.find((s: any) => s.name === name)?.value ?? 0;
        const teamId = entry?.team?.id;
        const rawShort = entry?.team?.shortDisplayName || entry?.team?.displayName || "Tak?m";
        const rawFull = entry?.team?.displayName || rawShort;
        const cleanName = fixTurkishName(teamId, rawShort);
        const computedForm = (formMap[cleanName] || []).slice(-5).join("");

        return {
          rank: Number(getStat("rank")) || idx + 1,
          points: Number(getStat("points")),
          form: computedForm || "GBGMG",
          all: {
            played: Number(getStat("gamesPlayed")),
            win: Number(getStat("wins")),
            draw: Number(getStat("ties")),
            lose: Number(getStat("losses")),
            goalsFor: Number(getStat("pointsFor")),
            goalsAgainst: Number(getStat("pointsAgainst")),
            goalDiff: Number(getStat("pointDifferential")),
          },
          team: {
            id: teamId || idx,
            name: cleanName,
            fullName: fixTurkishName(teamId, rawFull),
            logo: entry?.team?.logos?.[0]?.href || "",
          },
        };
      })
      .sort((a: any, b: any) => a.rank - b.rank);

    const goalCategory = leadersData?.leaders?.find((l: any) => l.name === "goals") || leadersData?.leaders?.[0];
    const topScorers = (goalCategory?.leaders || []).slice(0, 10).map((item: any) => ({
      player: {
        id: item?.athlete?.id,
        name: item?.athlete?.displayName || "Oyuncu",
        photo: item?.athlete?.headshot?.href || "",
      },
      teamName: fixTurkishName(item?.team?.id, item?.team?.shortDisplayName || ""),
      goals: item?.value ?? 0,
    }));

    const rawArticles = (newsData?.articles || []).slice(0, 8);
    const news = await Promise.all(
      rawArticles.map(async (art: any, idx: number) => {
        const [trTitle, trSummary] = await Promise.all([
          translateToTurkish(art?.headline || "Futbol G?ndemi"),
          translateToTurkish(art?.description || "Kar??la?ma ?ncesi ve sonras? g?ncel geli?meler..."),
        ]);

        return {
          id: `espn-news-${leagueCode}-${idx}`,
          tab: "haberler",
          author: "BiraderAjans",
          time: new Date(art?.published || Date.now()).toLocaleDateString("tr-TR", { day: "2-digit", month: "short" }),
          title: trTitle,
          summary: trSummary,
          image: art?.images?.[0]?.url || "",
          likes: 20 + idx * 7,
          liked: false,
          commentsList: [],
        };
      })
    );

    return NextResponse.json({
      season: "2026-2027",
      liveCount,
      standings,
      matches,
      topScorers,
      news,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "API Hatas?" }, { status: 500 });
  }
}
