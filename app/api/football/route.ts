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
  "1895": "Beşiktaş",
  "132335": "Amed SFK",
  "436": "Fenerbahçe",
  "7914": "RAMS Başakşehir",
  "6870": "Kasımpaşa",
  "995": "Kocaelispor",
  "7656": "Çaykur Rizespor",
  "789": "Göztepe",
  "132334": "Çorum FK",
  "996": "Gençlerbirliği",
  "19267": "Erzurumspor FK",
  "9078": "Alanyaspor",
  "7648": "Konyaspor",
  "11429": "Samsunspor",
  "20070": "Gaziantep FK",
  "20729": "Eyüpspor"
};

function fixTurkishName(id: string | number | undefined, raw: string): string {
  const strId = String(id || "");
  if (TR_ID_MAP[strId]) return TR_ID_MAP[strId];
  const low = (raw || "").toLowerCase();
  if (low.includes("gencler") || low.includes("gençler")) return "Gençlerbirliği";
  if (low.includes("kasimpasa")) return "Kasımpaşa";
  if (low.includes("eyup")) return "Eyüpspor";
  if (low.includes("erzurum")) return "Erzurumspor FK";
  if (low.includes("istanbul bb") || low.includes("basaksehir")) return "RAMS Başakşehir";
  if (low.includes("fenerbah")) return "Fenerbahçe";
  if (low.includes("besiktas")) return "Beşiktaş";
  if (low.includes("goztepe")) return "Göztepe";
  if (low.includes("rize")) return "Çaykur Rizespor";
  if (low.includes("corum")) return "Çorum FK";
  return raw || "Takım";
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
    { id: "101", name: "MKE Ankaragücü", p: 13, w: 9, d: 2, l: 2, gf: 24, ga: 11, pts: 29 },
    { id: "102", name: "Fatih Karagümrük", p: 13, w: 8, d: 3, l: 2, gf: 22, ga: 10, pts: 27 },
    { id: "103", name: "Bandırmaspor", p: 13, w: 8, d: 2, l: 3, gf: 21, ga: 13, pts: 26 },
    { id: "104", name: "Pendikspor", p: 13, w: 7, d: 4, l: 2, gf: 19, ga: 12, pts: 25 },
    { id: "105", name: "İstanbulspor", p: 13, w: 7, d: 3, l: 3, gf: 20, ga: 14, pts: 24 },
    { id: "106", name: "Sivasspor", p: 13, w: 6, d: 4, l: 3, gf: 18, ga: 13, pts: 22 },
    { id: "107", name: "Bodrum FK", p: 13, w: 6, d: 3, l: 4, gf: 17, ga: 14, pts: 21 },
    { id: "108", name: "Ümraniyespor", p: 13, w: 5, d: 4, l: 4, gf: 16, ga: 15, pts: 19 },
    { id: "109", name: "Manisa FK", p: 13, w: 5, d: 3, l: 5, gf: 15, ga: 15, pts: 18 },
    { id: "110", name: "Boluspor", p: 13, w: 5, d: 3, l: 5, gf: 14, ga: 16, pts: 18 },
    { id: "111", name: "Sakaryaspor", p: 13, w: 4, d: 4, l: 5, gf: 15, ga: 17, pts: 16 },
    { id: "112", name: "Keçiörengücü", p: 13, w: 4, d: 3, l: 6, gf: 14, ga: 18, pts: 15 },
    { id: "113", name: "Esenler Erokspor", p: 13, w: 4, d: 2, l: 7, gf: 13, ga: 19, pts: 14 },
    { id: "114", name: "Iğdır FK", p: 13, w: 3, d: 4, l: 6, gf: 12, ga: 17, pts: 13 },
    { id: "115", name: "Şanlıurfaspor", p: 13, w: 3, d: 3, l: 7, gf: 11, ga: 19, pts: 12 },
    { id: "116", name: "Hatayspor", p: 13, w: 2, d: 4, l: 7, gf: 10, ga: 20, pts: 10 },
    { id: "117", name: "Adanaspor", p: 13, w: 2, d: 2, l: 9, gf: 9, ga: 23, pts: 8 },
    { id: "118", name: "Yeni Malatyaspor", p: 13, w: 1, d: 2, l: 10, gf: 7, ga: 26, pts: 5 }
  ];

  const standings = clubs.map((c, i) => ({
    rank: i + 1,
    points: c.pts,
    all: { played: c.p, win: c.w, draw: c.d, lose: c.l, goalsFor: c.gf, goalsAgainst: c.ga, goalDiff: c.gf - c.ga },
    team: { id: c.id, name: c.name, fullName: c.name, logo: "https://a.espncdn.com/i/teamlogos/soccer/500/default-team-logo-500.png" }
  }));

  const matches = [
    {
      fixture: { id: "t1-1", date: "05 Ara", time: "20:00", state: "pre", status: { short: "20:00", elapsed: null }, venue: { name: "Eryaman Stadyumu" }, referee: "TFF 1. Lig" },
      league: { name: "Trendyol 1. Lig", round: "2026-2027 Sezonu" },
      teams: {
        home: { name: "MKE Ankaragücü", logo: "https://a.espncdn.com/i/teamlogos/soccer/500/default-team-logo-500.png" },
        away: { name: "Bandırmaspor", logo: "https://a.espncdn.com/i/teamlogos/soccer/500/default-team-logo-500.png" }
      },
      goals: { home: "-", away: "-" }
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
    const [scoreboardRes, standingsRes, leadersRes, newsRes] = await Promise.all([
      fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${espnSlug}/scoreboard`, { cache: "no-store" }),
      fetch(`https://site.api.espn.com/apis/v2/sports/soccer/${espnSlug}/standings?season=2026`, { cache: "no-store" }),
      fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${espnSlug}/leaders`, { cache: "no-store" }),
      fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${espnSlug}/news`, { cache: "no-store" }),
    ]);

    const scoreboardData = await scoreboardRes.json();
    let standingsData = await standingsRes.json();
    const leadersData = await leadersRes.json();
    const newsData = await newsRes.json();

    if (!standingsData?.children?.[0]?.standings?.entries?.length) {
      const fallbackRes = await fetch(
        `https://site.api.espn.com/apis/v2/sports/soccer/${espnSlug}/standings`,
        { cache: "no-store" }
      );
      standingsData = await fallbackRes.json();
    }

    const rawEntries = standingsData?.children?.[0]?.standings?.entries || [];

    const standings = rawEntries
      .map((entry: any, idx: number) => {
        const stats = entry.stats || [];
        const getStat = (name: string) => stats.find((s: any) => s.name === name)?.value ?? 0;
        const teamId = entry.team?.id;
        const rawShort = entry.team?.shortDisplayName || entry.team?.displayName || "Takım";
        const rawFull = entry.team?.displayName || rawShort;

        return {
          rank: Number(getStat("rank")) || idx + 1,
          points: Number(getStat("points")),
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
            name: fixTurkishName(teamId, rawShort),
            fullName: fixTurkishName(teamId, rawFull),
            logo: entry.team?.logos?.[0]?.href || "",
          },
        };
      })
      .sort((a: any, b: any) => a.rank - b.rank);

    let liveCount = 0;
    const matches = (scoreboardData?.events || []).map((ev: any) => {
      const comp = ev.competitions?.[0];
      const homeComp = comp?.competitors?.find((c: any) => c.homeAway === "home");
      const awayComp = comp?.competitors?.find((c: any) => c.homeAway === "away");
      const state = ev.status?.typei.state;

      if (state === "in") liveCount++;

      const d = new Date(ev.date);
      const dateStr = d.toLocaleDateString("tr-TR", { day: "2-digit", month: "short" });
      const timeStr = d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });

      let shortStatus = timeStr;
      if (state === "post") shortStatus = "MS";
      else if (state === "in") shortStatus = ev.status?.displayClock || "CANLI";

      return {
        fixture: {
          id: ev.id,
          date: dateStr,
          time: timeStr,
          state,
          status: { short: shortStatus, elapsed: state === "in" ? ev.status?.displayClock : null },
          venue: { name: comp?.venuei.fullName || "Stadyum" },
          referee: "Resmi Müsabaka",
        },
        league: { name: scoreboardData?.leagues?.[0]?.name || "Lig", round: "2026-2027 Sezonu" },
        teams: {
          home: {
            name: fixTurkishName(homeComp?.team?.id, homeComp?.team?.shortDisplayName || homeComp?.team?.name || ""),
            logo: homeComp?.team?.logo || "",
          },
          away: {
            name: fixTurkishName(awayComp?.team?.id, awayComp?.team?.shortDisplayName || awayComp?.team?.name || ""),
            logo: awayComp?.team?.logo || "",
          },
        },
        goals: {
          home: state === "pre" ? "-" : (homeComp?.score ?? 0),
          away: state === "pre" ? "-" : (awayComp?.score ?? 0),
        },
      };
    });

    const goalCategory = leadersData?.leaders?.find((l: any) => l.name === "goals") || leadersData?.leaders?.[0];
    const topScorers = (goalCategory?.leaders || []).slice(0, 10).map((item: any) => ({
      player: {
        id: item.athletei.id,
        name: item.athletei.displayName || "Oyuncu",
        photo: item.athletei.headshot?.href || "",
      },
      teamName: fixTurkishName(item.team?.id, item.team?.shortDisplayName || ""),
      goals: item.value ?? 0,
    }));

    const rawArticles = (newsData?.articles || []).slice(0, 8);
    const news = await Promise.all(
      rawArticles.map(async (art: any, idx: number) => {
        const [trTitle, trSummary] = await Promise.all([
          translateToTurkish(art.headline || "Futbol Gündemi"),
          translateToTurkish(art.description || "Karşılaşma öncesi ve sonrası güncel gelişmeler..."),
        ]);

        return {
          id: `espn-news-${leagueCode}-${idx}`,
          tab: "haberler",
          author: "BiraderAjans",
          time: new Date(art.published || Date.now()).toLocaleDateString("tr-TR", { day: "2-digit", month: "short" }),
          title: trTitle,
          summary: trSummary,
          image: art.images?.[0]?.url || "",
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
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}