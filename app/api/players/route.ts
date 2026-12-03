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

function calculateExactAge(dobString?: string, fallbackAge?: any): string {
  if (dobString) {
    const dob = new Date(dobString);
    if (!isNaN(dob.getTime())) {
      const today = new Date();
      let age = today.getFullYear() - dob.getFullYear();
      const m = today.getMonth() - dob.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
        age--;
      }
      if (age > 14 && age < 50) return `${age}`;
    }
  }
  return fallbackAge ? `${fallbackAge}` : "Belirtilmemiş";
}

function formatHeightMetric(rawHeight?: any): string {
  if (!rawHeight) return "Belirtilmemiş";
  const str = String(rawHeight);
  const ftMatch = str.match(/(\d+)'\s*(\d+)/);
  if (ftMatch) {
    const feet = parseInt(ftMatch[1], 10);
    const inches = parseInt(ftMatch[2], 10);
    const cm = Math.round((feet * 30.48) + (inches * 2.54));
    return `${(cm / 100).toFixed(2)} m`;
  }
  if (/^\d{3}$/.test(str)) {
    return `${(parseInt(str, 10) / 100).toFixed(2)} m`;
  }
  return str;
}

function collectAllStats(obj: any, map: Record<string, string>) {
  if (!obj || typeof obj !== "object") return;
  if (Array.isArray(obj)) {
    for (const item of obj) collectAllStats(item, map);
    return;
  }
  if (obj.name && (obj.displayValue !== undefined || obj.value !== undefined)) {
    map[obj.name] = String(obj.displayValue ?? obj.value);
    if (obj.abbreviation) map[obj.abbreviation] = String(obj.displayValue ?? obj.value);
  }
  for (const k of Object.keys(obj)) {
    if (typeof obj[k] === "object") collectAllStats(obj[k], map);
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const leagueCode = searchParams.get("league") || "203";
  const teamId = searchParams.get("teamId") || "";
  const playerId = searchParams.get("playerId") || "";
  const espnSlug = ESPN_LEAGUES[leagueCode] || "tur.1";

  try {
    // TEK OYUNCU DETAYLI PROFIL VE ISTATISTIK SORGUSU
    if (playerId) {
      const [overviewRes, coreRes] = await Promise.all([
        fetch(`https://site.web.api.espn.com/apis/common/v3/sports/soccer/${espnSlug}/athletes/${playerId}/overview`, { cache: "no-store" }),
        fetch(`https://sports.core.api.espn.com/v2/sports/soccer/leagues/${espnSlug}/athletes/${playerId}?lang=en&region=us`, { cache: "no-store" })
      ]);

      const overview = overviewRes.ok ? await overviewRes.json() : {};
      const core = coreRes.ok ? await coreRes.json() : {};

      const statMap: Record<string, string> = {};
      collectAllStats(overview, statMap);

      const dobRaw = core.dateOfBirth || overview?.athletei.dateOfBirth;
      const dobFormatted = dobRaw ? new Date(dobRaw).toLocaleDateString("tr-TR") : "Belirtilmemiş";
      const citizenship =
        core.citizenship ||
        core.birthPlacei.country ||
        overview?.athletei.citizenship ||
        "Belirtilmemiş";

      const posRaw = core.position?.abbreviation || overview?.athletei.position?.abbreviation || "OS";
      let posTr = posRaw;
      if (posRaw === "G" || posRaw === "GK") posTr = "Kaleci";
      else if (posRaw === "D" || posRaw === "DF") posTr = "Defans";
      else if (posRaw === "M" || posRaw === "MF") posTr = "Orta Saha";
      else if (posRaw === "F" || posRaw === "FW") posTr = "Forvet";

      return NextResponse.json({
        profile: {
          id: playerId,
          name: core.displayName || overview?.athletei.displayName || "Futbolcu",
          jersey: core.jersey || overview?.athletei.jersey || "-",
          position: posTr,
          age: calculateExactAge(dobRaw, core.age),
          birthDate: dobFormatted,
          nationality: citizenship,
          height: formatHeightMetric(core.displayHeight || core.height || overview?.athletei.displayHeight),
          foot: core.preferredFoot || "Sağ / Çift",
          stats: {
            appearances: statMap.appearances || statMap.APP || statMap.GP || "0",
            starts: statMap.starts || statMap.GS || "0",
            minutes: statMap.minutes || statMap.MIN || "0'",
            goals: statMap.totalGoals || statMap.goals || statMap.G || "0",
            assists: statMap.goalAssists || statMap.assists || statMap.A || "0",
            shots: statMap.totalShots || statMap.SH || "0",
            shotsOnTarget: statMap.shotsOnTarget || statMap.SOG || "0",
            foulsCommitted: statMap.foulsCommitted || statMap.FC || "0",
            foulsSuffered: statMap.foulsSuffered || statMap.FS || "0",
            yellowCards: statMap.yellowCards || statMap.YC || "0",
            redCards: statMap.redCards || statMap.RC || "0",
            saves: statMap.saves || statMap.SV || "0",
            cleanSheets: statMap.cleanSheets || statMap.CS || "0",
          }
        }
      });
    }

    // TAKIM LISTESI VE KADRO SORGUSU
    const teamsRes = await fetch(
      `https://site.api.espn.com/apis/site/v2/sports/soccer/${espnSlug}/teams`,
      { cache: "no-store" }
    );
    const teamsData = await teamsRes.json();
    const rawTeams = teamsData?.sports?.[0]?.leagues?.[0]?.teams || [];

    const teams = rawTeams.map((t: any) => ({
      id: t.team?.id,
      name: t.team?.shortDisplayName || t.team?.displayName,
      fullName: t.team?.displayName,
      logo: t.team?.logos?.[0]?.href || ""
    }));

    const targetTeamId = teamId || (teams[0]?.id || "");
    if (!targetTeamId) {
      return NextResponse.json({ teams: [], players: [], selectedTeamId: "" });
    }

    const rosterRes = await fetch(
      `https://site.api.espn.com/apis/site/v2/sports/soccer/${espnSlug}/teams/${targetTeamId}/roster`,
      { cache: "no-store" }
    );
    const rosterData = await rosterRes.json();
    const athletes = rosterData?.athletes || [];

    const players = athletes.map((a: any) => {
      const posRaw = a.position?.abbreviation || a.position?.name || "OS";
      let posTr = posRaw;
      if (posRaw === "G" || posRaw === "GK") posTr = "Kaleci";
      else if (posRaw === "D" || posRaw === "DF") posTr = "Defans";
      else if (posRaw === "M" || posRaw === "MF") posTr = "Orta Saha";
      else if (posRaw === "F" || posRaw === "FW") posTr = "Forvet";

      const statMap: Record<string, string> = {};
      collectAllStats(a.statistics, statMap);

      return {
        id: a.id,
        name: a.displayName || a.fullName || "Futbolcu",
        jersey: a.jersey || "-",
        position: posTr,
        age: calculateExactAge(a.dateOfBirth, a.age),
        birthDate: a.dateOfBirth ? new Date(a.dateOfBirth).toLocaleDateString("tr-TR") : "Belirtilmemiş",
        nationality: a.citizenship || a.flag?.alt || "Belirtilmemiş",
        height: formatHeightMetric(a.displayHeight),
        stats: {
          appearances: statMap.appearances || statMap.APP || statMap.GP || "0",
          starts: statMap.starts || statMap.GS || "0",
          minutes: statMap.minutes || statMap.MIN || "0'",
          goals: statMap.totalGoals || statMap.goals || statMap.G || "0",
          assists: statMap.goalAssists || statMap.assists || statMap.A || "0",
          shots: statMap.totalShots || statMap.SH || "0",
          shotsOnTarget: statMap.shotsOnTarget || statMap.SOG || "0",
          foulsCommitted: statMap.foulsCommitted || statMap.FC || "0",
          foulsSuffered: statMap.foulsSuffered || statMap.FS || "0",
          yellowCards: statMap.yellowCards || statMap.YC || "0",
          redCards: statMap.redCards || statMap.RC || "0",
          saves: statMap.saves || statMap.SV || "0",
          cleanSheets: statMap.cleanSheets || statMap.CS || "0",
        }
      };
    });

    return NextResponse.json({
      teams,
      players,
      selectedTeamId: targetTeamId
    });
  } catch (err: any) {
    return NextResponse.json({ teams: [], players: [], error: err.message }, { status: 500 });
  }
}