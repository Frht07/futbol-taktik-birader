"use client";

import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import React, { useState, useEffect } from "react";
import TaktikTahtasi, { PitchMiniPreview, TacticBoardData } from "./TaktikTahtasi";
import {
  AuthModal,
  AdminPanel,
  INITIAL_TEAM_USERS,
  SiteUser,
  getRoleBadgeStyle,
} from "./AdminAndAuth";
import {
  Home as HomeIcon,
  Radio,
  Calendar,
  Trophy,
  Shield,
  Users,
  Newspaper,
  LineChart,
  ChevronRight,
  MessageSquare,
  ThumbsUp,
  Share2,
  CheckCircle2,
  Crown,
  X,
  Menu,
  RefreshCw,
  MapPin,
  Clock,
  Flame,
  PlusCircle,
  Send,
  Trash2,
  Image as ImageIcon,
  Check,
  Award,
  BarChart2,
  Shirt,
  ClipboardList,
  BookOpen,
  CircleDot,
  LogIn,
  LogOut,
} from "lucide-react";

const LEAGUE_LOGOS: Record<string, string> = {
  "203": "https://media.api-sports.io/football/leagues/203.png",
  "206": "https://media.api-sports.io/football/leagues/206.png",
  "39": "https://media.api-sports.io/football/leagues/39.png",
  "140": "https://media.api-sports.io/football/leagues/140.png",
  "135": "https://media.api-sports.io/football/leagues/135.png",
  "78": "https://media.api-sports.io/football/leagues/78.png",
  "61": "https://media.api-sports.io/football/leagues/61.png",
  "2": "https://media.api-sports.io/football/leagues/2.png",
  "3": "https://media.api-sports.io/football/leagues/3.png",
};


function FormStripChart({ form }: { form?: string }) {
  const raw = String(form || "").trim().toUpperCase();
  const letters = raw
    ? raw.split("").filter((ch) => ["W", "D", "L", "G", "B", "M"].includes(ch)).slice(-5)
    : [];
  const items = letters.length > 0 ? letters : ["G", "B", "G", "M", "G"];
  return (
    <div className="flex items-center gap-1.5" title={items.join(" - ")}>

      {items.map((ch, idx) => {
        const isWin = ch === "W" || ch === "G";
        const isDraw = ch === "D" || ch === "B";
        const label = ch === "W" ? "G" : ch === "D" ? "B" : ch === "L" ? "M" : ch;
        const heightClass = isWin ? "h-6 bg-emerald-500/90 text-white" : isDraw ? "h-4 bg-amber-400/90 text-black" : "h-3 bg-rose-500/90 text-white";
        return (
          <div key={idx} className="flex flex-col items-center gap-1">
            <div className={"w-6 rounded-sm flex items-center justify-center text-[10px] font-black " + heightClass}>
              {label}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function LeagueLogoBadge({ id, name }: { id?: string | number; name?: string }) {
  const key = String(id || "");
  const src = LEAGUE_LOGOS[key] || "";
  const label = (name || "L").slice(0, 2).toUpperCase();
  return (
    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-black/50 text-[9px] font-black text-orange-400">
      {src ? (
        <img
          src={src}
          alt={name || "Lig Logosu"}
          className="h-full w-full object-contain"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      ) : null}
      <span>{label}</span>
    </span>
  );
}

const LEAGUES = [
  { id: "203", name: "Trendyol Süper Lig", badge: "TR", color: "bg-red-600" },
  { id: "204", name: "Trendyol 1. Lig", badge: "1L", color: "bg-orange-600" },
  { id: "39", name: "Premier Lig", badge: "EN", color: "bg-purple-700" },
  { id: "140", name: "La Liga", badge: "ES", color: "bg-red-500" },
  { id: "135", name: "Serie A", badge: "IT", color: "bg-blue-600" },
  { id: "78", name: "Bundesliga", badge: "DE", color: "bg-red-700" },
  { id: "61", name: "Ligue 1", badge: "FR", color: "bg-sky-600" },
  { id: "2", name: "UEFA Şampiyonlar Ligi", badge: "CL", color: "bg-indigo-800" },
  { id: "3", name: "UEFA Avrupa Ligi", badge: "EL", color: "bg-orange-500" },
  { id: "848", name: "Konferans Ligi", badge: "KL", color: "bg-emerald-600" },
];

const TACTIC_GUIDES = [
  {
    id: "tg-1",
    formation: "4-2-3-1",
    title: "Ön Alan Şok Presi (Gegenpressing) ve Hızlı Geçiş",
    level: "Yüksek Tempo • Modern Sistem",
    inPossession:
      "Bekler çizgiye basarak genişlik sağlar. İki ön liberodan biri stoperlerin arasına girip 3'lü çıkış oluştururken, 10 numara ve kanatlar rakip stoper-bek arasındaki yarı alanlara (half-space) sızar.",
    outPossession:
      "Top kaybedildiği an en yakın 3 oyuncu 5 saniye boyunca topa şok pres uygular. Pas açıları kapatılır, rakip uzun vurmaya zorlanır ve savunma çizgisi orta sahaya kadar çıkar.",
    keyRoles: "Baskıcı Santrafor, Dinamik 8 Numara, Çizgiyi Kullanan Kanatlar",
  },
  {
    id: "tg-2",
    formation: "3-4-2-1",
    title: "Kanat Bek Hakimiyeti ve Yarı Alan Üçgenleri",
    level: "Esnek Yapı • Hücum Çeşitliliği",
    inPossession:
      "3 stoper geride sayısal üstünlük kurar. Kanat bekler rakip bekleri çizgiye hapsederken iki on numara (10) merkez orta sahalarla baklava dilimi oluşturarak pas istasyonu olur.",
    outPossession:
      "Kanat bekler savunma hattına geri çekilerek 5-4-1 veya 5-2-3 bloğuna dönüşür. Ceza sahası genişliği tamamen kapatılır ve rakip etkisiz ortalara yönlendirilir.",
    keyRoles: "Yüksek Kondisyonlu Kanat Bekler, Oyun Kurucu Stoper",
  },
  {
    id: "tg-3",
    formation: "4-3-3 (Ofansif)",
    title: "Geriden Kısa Pasla Oyun Kurma (Build-Up) ve Topa Sahip Olma",
    level: "Pozisyon Oyunu • Pas Hakimiyeti",
    inPossession:
      "Kaleci oyun kurulumuna 11. saha oyuncusu gibi katılır. Tek pivot (6 numara) sürekli boşa çıkarak stoperlerden top alır; iki iç orta saha (8-10) hatlar arasına girerek derinlik yaratır.",
    outPossession:
      "4-1-4-1 düzenine geçilerek merkez koridor tamamen kilitlenir. Kanat oyuncuları rakip bekleri takip eder, santrafor ise rakip ön liberoya gölge markajı yapar.",
    keyRoles: "Baskı Altında Soğukkanlı Regista, Teknik İç Orta Sahalar",
  },
  {
    id: "tg-4",
    formation: "5-3-2 / 4-4-2",
    title: "Kompakt Orta/Alçak Blok ve Direkt Kontra Atak",
    level: "Disiplinli Savunma • Ölümcül Geçiş",
    inPossession:
      "Top kazanıldığı anda ilk pas doğrudan boş alana koşan çift forvetten birine atılır. İkinci forvet duvar pası (link-up) yaparak arkadan gelen orta sahalara koridor açar.",
    outPossession:
      "Savunma ve orta saha hatları arasındaki mesafe en fazla 25 metrede tutulur. Rakibin merkezi delmesine izin verilmez, tüm takım topun arkasına geçerek alan daraltır.",
    keyRoles: "Hızlı Geçiş Forveti, İkili Mücadele Kazanan Orta Saha",
  },
];

const INITIAL_POSTS = [
  {
    id: "post-1",
    tab: "konusmalar",
    author: "FutbolBirader",
    role: "Editör",
    time: "2 saat önce",
    title: "Haftanın Maçları Sonrası: Zirve Yarışında Son Durum",
    summary: "Galatasaray ve Trabzonspor'un zirve takibi sürerken Beşiktaş ve Amed SFK'nın çıkışı haftaya damga vurdu. Maç sonu teknik direktör açıklamaları ve kırılma anları...",
    image: "",
    likes: 124,
    liked: false,
    commentsList: [
      { id: "c1", user: "TaktikAnalizci", text: "Özellikle ikinci yarılardaki orta saha geçişleri skoru belirledi." },
    ],
  },
  {
    id: "post-2",
    tab: "analizler",
    author: "TaktikTahtası",
    role: "Editör",
    time: "4 saat önce",
    title: "3-4-2-1 Dizilişinde Kanat Beklerin Savunma Arkası Koşuları",
    summary: "Modern futbolda merkezi kapatan rakiplere karşı yarı alan (half-space) koşularının xG üretimine ve ceza sahası içi pas bağlantılarına doğrudan etkisi...",
    image: "",
    likes: 89,
    liked: false,
    commentsList: [],
  },
  {
    id: "post-3",
    tab: "haberler",
    author: "BiraderHaber",
    role: "Editör",
    time: "5 saat önce",
    title: "Hafta Sonu Derbi ve Kritik Maçlar Öncesi Muhtemel 11'ler",
    summary: "Zirve hattını yakından ilgilendiren mücadeleler öncesinde sakat ve cezalı oyuncular, kamp kadroları ve teknik heyetlerin son taktik provaları...",
    image: "",
    likes: 64,
    liked: false,
    commentsList: [],
  },
];

export default function Home() {
  const [activeNav, setActiveNav] = useState("Ana Sayfa");
  const [selectedLeague, setSelectedLeague] = useState("203");
  const [activeTab, setActiveTab] = useState("konusmalar");
  const [forumRoom, setForumRoom] = useState<"on" | "son" | "genel">("on");
  const [forumInput, setForumInput] = useState("");
  const [forumSending, setForumSending] = useState(false);

  const [selectedMatch, setSelectedMatch] = useState<any>(null);
  const [customBrandName, setCustomBrandName] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return (
        localStorage.getItem("ftb_custom_site_name") ||
        process.env.NEXT_PUBLIC_SITE_NAME ||
        "Futbol Taktik Birader"
      );
    }
    return process.env.NEXT_PUBLIC_SITE_NAME || "Futbol Taktik Birader";
  });
  const [brandInput, setBrandInput] = useState<string>(customBrandName);

  const [matchDetail, setMatchDetail] = useState<any>(null);
  const [matchDetailLoading, setMatchDetailLoading] = useState(false);
  const [matchModalTab, setMatchModalTab] = useState<"ozet" | "istatistik" | "kadro">("ozet");
  const [selectedTeam, setSelectedTeam] = useState<any>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [matches, setMatches] = useState<any[]>([]);
  const [matchTeamFilter, setMatchTeamFilter] = useState("");
  const [standings, setStandings] = useState<any[]>([]);
  const [apiNews, setApiNews] = useState<any[]>([]);
  const [liveCount, setLiveCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Kullanıcı, Üyelik ve Admin State'leri
  const [users, setUsers] = useState<SiteUser[]>(INITIAL_TEAM_USERS);
  const [currentUser, setCurrentUser] = useState<SiteUser | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [tickerText, setTickerText] = useState(
    "2026-2027 Sezonu: Canlı skorlar, oyuncu kadroları, taktik rehberi, taktik tahtası ve yönetim paneli yayında!"
  );
  const [heroTitle, setHeroTitle] = useState(
    "Canlı Skorlar, Kadrolar, Taktik Rehberi ve Taktik Tahtası!"
  );

  // Oyuncular Bölümü State'leri
  const [rosterTeams, setRosterTeams] = useState<any[]>([]);
  const [selectedRosterTeamId, setSelectedRosterTeamId] = useState<string>("");
  const [playersList, setPlayersList] = useState<any[]>([]);
  const [playersLoading, setPlayersLoading] = useState(false);
  const [playerPosFilter, setPlayerPosFilter] = useState<string>("Tümü");
  const [playerSearch, setPlayerSearch] = useState<string>("");
  const [selectedPlayerModal, setSelectedPlayerModal] = useState<any>(null);

  // Gönderi & Yorum State'leri
  const [posts, setPosts] = useState<any[]>(INITIAL_POSTS);
  const [composerOpen, setComposerOpen] = useState(false);
  const [newTab, setNewTab] = useState("konusmalar");
  const [newTitle, setNewTitle] = useState("");
  const [newSummary, setNewSummary] = useState("");
  const [newImage, setNewImage] = useState("");
  const [openCommentsId, setOpenCommentsId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");
  const [sharedId, setSharedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedPosts = localStorage.getItem("ftb_posts_v4");
      if (savedPosts) setPosts(JSON.parse(savedPosts));

      const savedUsers = localStorage.getItem("ftb_users_v1");
      if (savedUsers) {
        const parsed = JSON.parse(savedUsers);
        if (Array.isArray(parsed) && parsed.length > 0) setUsers(parsed);
      }

      const savedSession = localStorage.getItem("ftb_session_user");
      if (savedSession) setCurrentUser(JSON.parse(savedSession));

      const savedTicker = localStorage.getItem("ftb_ticker");
      if (savedTicker) setTickerText(savedTicker);

      const savedHero = localStorage.getItem("ftb_hero_title");
      if (savedHero) setHeroTitle(savedHero);
    } catch {}
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/community?kind=tactics", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active || !Array.isArray(d?.tactics) || d.tactics.length === 0) return;
        const dbPosts = d.tactics.map((t: any) => ({
          id: "db-tactic-" + String(t.id),
          tab: "analizler",
          author: t.author_name || "Anonim",
          role: "Üye",
          time: "Veritabanı",
          badge: "Taktik Tahtası",
          title: t.name || "Kaydedilen Taktik",
          summary: t.notes || (t.formation ? "Dizili?: " + t.formation : "Sahada hazırlanan taktik planı."),
          image: "",
          tacticBoard: t.board_state && typeof t.board_state === "object" ? t.board_state : undefined,
          likes: 1,
          liked: false,
          isCustom: true,
        }));
        setPosts((prev) => {
          const existingIds = new Set(prev.map((p: any) => String(p.id)));
          const fresh = dbPosts.filter((p: any) => !existingIds.has(String(p.id)));
          return fresh.length > 0 ? [...fresh, ...prev] : prev;
        });
      })
      .catch(() => {});
    const liveMatchSnippets = Array.isArray(matches)
    ? matches
        .filter((m: any) => m?.isLive || String(m?.status || "").toLowerCase().includes("live"))
        .slice(0, 2)
        .map((m: any) => `CANLI: ${m.homeTeam || m.home || ""} ${m.homeScore ?? ""} - ${m.awayScore ?? ""} ${m.awayTeam || m.away || ""}`.trim())
    : [];

  const newsSnippets = Array.isArray(apiNews)
    ? apiNews
        .map((n: any) => String(n?.title || "").trim())
        .filter(Boolean)
        .slice(0, 4)
    : [];

  const tickerCombinedText = [tickerText, ...liveMatchSnippets, ...newsSnippets]
    .filter(Boolean)
    .join("  ?  ");

  return () => {
      active = false;
    };
  }, []);


  useEffect(() => {
    let active = true;
    const mapRole = (r: string) =>
      r === "admin" ? "Kurucu" : r === "moderator" ? "Moderatör" : r === "editor" ? "Editör" : "Üye";
    const toDbRole = (r: string) =>
      r === "Kurucu" ? "admin" : r === "Moderatör" ? "moderator" : r === "Editör" ? "editor" : "user";

    const syncUsersAndSession = async () => {
      try {
        await fetch("/api/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...getOrCreateDeviceInfo(),
            action: "seed_users",
            users: INITIAL_TEAM_USERS.map((u) => ({
              username: u.username,
              email: u.email,
              password: u.password,
              role: toDbRole(u.role),
            })),
          }),
        });

        let token = "";
        try {
          token = localStorage.getItem("ftb_session_token") || "";
        } catch {}

        const res = await fetch(`/api/auth${token ? `?token=${encodeURIComponent(token)}` : ""}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = await res.json();
        if (!active) return;

        if (Array.isArray(data?.users) && data.users.length > 0) {
          setUsers((prev) => {
            const merged = [...prev];
            for (const dbU of data.users) {
              const idx = merged.findIndex(
                (m) => m.username.toLowerCase() === String(dbU.username || "").toLowerCase()
              );
              if (idx === -1) {
                merged.push({
                  id: String(dbU.id),
                  fullName: String(dbU.username),
                  username: String(dbU.username),
                  email: String(dbU.email || ""),
                  password: "",
                  role: mapRole(String(dbU.role || "user")) as any,
                });
              }
            }
            return merged;
          });
        }

        if (data?.sessionUser) {
          setCurrentUser((prev) => {
            if (prev && prev.username.toLowerCase() === String(data.sessionUser.username).toLowerCase()) {
              return prev;
            }
            return {
              id: String(data.sessionUser.id),
              fullName: String(data.sessionUser.username),
              username: String(data.sessionUser.username),
              email: String(data.sessionUser.email || ""),
              password: "",
              role: mapRole(String(data.sessionUser.role || "user")) as any,
            };
          });
        }
      } catch {}
    };

    syncUsersAndSession();
    return () => {
      active = false;
    };
  }, []);


  useEffect(() => {
    let active = true;
    fetch("/api/community?kind=posts", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active || !Array.isArray(d?.posts) || d.posts.length === 0) return;
        const mapped = d.posts.map((p: any) => ({
          id: String(p.id),
          author: p.author_name || "Anonim",
          role: p.author_role ?? "Üye",
          category: p.category || "Genel",
          title: p.title || "",
          content: p.content || "",
          formation: p.formation || undefined,
          tags: Array.isArray(p.tags) ? p.tags : [],
          likes: Number(p.likes_count || 0),
          comments: Array.isArray(p.comments) ? p.comments : [],
          createdAt: p.created_at || new Date().toISOString(),
        }));
        setPosts(mapped);
        try {
          localStorage.setItem("ftb_posts_v4", JSON.stringify(mapped));
        } catch {}
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);


  useEffect(() => {
    let visitorId = "";
    let sessionId = "";
    try {
      visitorId = localStorage.getItem("ftb_visitor_id") || "";
      if (!visitorId) {
        visitorId = "v_" + Math.random().toString(36).slice(2, 12) + "_" + Date.now().toString(36);
        localStorage.setItem("ftb_visitor_id", visitorId);
      }
      sessionId = sessionStorage.getItem("ftb_session_id") || "";
      if (!sessionId) {
        sessionId = "s_" + Math.random().toString(36).slice(2, 12);
        sessionStorage.setItem("ftb_session_id", sessionId);
      }
    } catch {}

    const sendTraffic = (eventType: string) => {
      fetch("/api/traffic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitor_id: visitorId,
          session_id: sessionId,
          user_id: currentUser?.id || null,
          username: currentUser?.username || null,
          event_type: eventType,
          page_path: "/" + encodeURIComponent(activeNav || "Ana Sayfa"),
          referrer: typeof document !== "undefined" ? document.referrer || null : null,
        }),
      }).catch(() => {});
    };

    sendTraffic("pageview");
    const heartbeat = setInterval(() => sendTraffic("heartbeat"), 60000);
    return () => clearInterval(heartbeat);
  }, [activeNav, currentUser?.id, currentUser?.username]);


  useEffect(() => {
    let active = true;
    let saveTimer: ReturnType<typeof setTimeout> | null = null;

    const loadLiveTicker = async () => {
      try {
        const res = await fetch("/api/live-ticker", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (active && typeof data?.live_ticker_text === "string" && data.live_ticker_text.trim()) {
          setTickerText(data.live_ticker_text);
          try {
            localStorage.setItem("ftb_ticker", data.live_ticker_text);
          } catch {}
        }
      } catch {}
    };

    loadLiveTicker();

    const intervalId = setInterval(loadLiveTicker, 10000);

    const supabase = getSupabaseBrowserClient();
    let channel: any = null;
    if (supabase) {
      channel = supabase
        .channel("site-settings-ticker-live")
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "site_settings",
            filter: "id=eq.1",
          },
          (payload: any) => {
            const nextText = payload?.new?.live_ticker_text;
            if (active && typeof nextText === "string" && nextText.trim()) {
              setTickerText(nextText);
              try {
                localStorage.setItem("ftb_ticker", nextText);
              } catch {}
            }
          }
        )
        .subscribe();
    }

    return () => {
      active = false;
      if (saveTimer) clearTimeout(saveTimer);
      clearInterval(intervalId);
      if (supabase && channel) {
        supabase.removeChannel(channel);
      }
    };
  }, []);


  const canPublishContent =
    currentUser &&
    (currentUser.role === "Kurucu" ||
      currentUser.role === "Moderatör" ||
      currentUser.role === "Editör" ||
      currentUser.role === "Yazar");

  const canAccessAdminPanel =
    currentUser && (currentUser.role === "Kurucu" || currentUser.role === "Moderatör");

  const handleLoginSuccess = (u: SiteUser) => {
    setCurrentUser(u);
    try {
      localStorage.setItem("ftb_session_user", JSON.stringify(u));
    } catch {}
  };

  
  const getOrCreateDeviceInfo = () => {
    if (typeof window === "undefined") return { deviceId: "server-dev", deviceLabel: "Web" };
    let devId = localStorage.getItem("ftb_device_id") || "";
    if (!devId) {
      devId = "dev-" + Math.random().toString(36).slice(2, 10) + "-" + Date.now().toString(36);
      localStorage.setItem("ftb_device_id", devId);
    }
    const ua = navigator.userAgent || "Cihaz";
    const label = ua.includes("Mobile") ? "Mobil Taray?c?" : "Masa?st? Taray?c?";
    return { deviceId: devId, deviceLabel: label };
  };

  
  const [shareCopied, setShareCopied] = useState(false);

  const handleShareSite = async () => {
    try {
      const shareUrl = window.location.origin;
      if (navigator.share) {
        await navigator.share({
          title: customBrandName,
          text: customBrandName + " - Canl? skorlar, puan durumu ve taktik forumu yay?nda!",
          url: shareUrl
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        setShareCopied(true);
        setTimeout(() => setShareCopied(false), 2500);
      }
    } catch {}
  };

  useEffect(() => {
    fetch("/api/live-ticker", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d?.site_name) {
          setCustomBrandName(d.site_name);
          setBrandInput(d.site_name);
        }
      })
      .catch(() => {});
  }, []);

  const handleLogout = () => {
    setCurrentUser(null);
    setComposerOpen(false);
    if (activeNav === "Admin Paneli") setActiveNav("Ana Sayfa");
    try {
      const tok = localStorage.getItem("ftb_session_token");
      if (tok) {
        fetch("/api/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "logout", token: tok }),
        }).catch(() => {});
      }
      localStorage.removeItem("ftb_session_user");
      localStorage.removeItem("ftb_session_token");
    } catch {}
  };

  const handleRegisterUser = (newU: SiteUser) => {
    const updated = [...users, newU];
    setUsers(updated);
    try {
      localStorage.setItem("ftb_users_v1", JSON.stringify(updated));
    } catch {}
  };

  const handleUpdateUsers = (updated: SiteUser[]) => {
    setUsers(updated);
    try {
      localStorage.setItem("ftb_users_v1", JSON.stringify(updated));
    } catch {}
    if (currentUser) {
      const refreshedMe = updated.find((u) => u.id === currentUser.id);
      if (refreshedMe) {
        setCurrentUser(refreshedMe);
        try {
          localStorage.setItem("ftb_session_user", JSON.stringify(refreshedMe));
        } catch {}
      }
    }
  };

  const fetchPlayersData = async (leagueId: string, teamId?: string) => {
    setPlayersLoading(true);
    try {
      const q = teamId ? `league=${leagueId}&teamId=${teamId}` : `league=${leagueId}`;
      const res = await fetch(`/api/players?${q}`);
      const data = await res.json();
      setRosterTeams(data.teams || []);
      setPlayersList(data.players || []);
      if (data.selectedTeamId) {
        setSelectedRosterTeamId(data.selectedTeamId);
      }
    } catch {
      setPlayersList([]);
    } finally {
      setPlayersLoading(false);
    }
  };

  useEffect(() => {
    if (activeNav === "Oyuncular") {
      fetchPlayersData(selectedLeague);
    }
  }, [activeNav, selectedLeague]);

  useEffect(() => {
    let active = true;
    if (activeNav !== "Forum") return;
    const refreshForum = () => {
      fetch("/api/community?kind=posts", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (active && d && Array.isArray(d.posts) && typeof setPosts === "function") {
            setPosts(d.posts);
          }
        })
        .catch(() => {});
    };
    refreshForum();
    const pollTimer = setInterval(refreshForum, 5000);
    return () => {
      active = false;
      clearInterval(pollTimer);
    };
  }, [activeNav]);


  const openMatchDetails = async (matchObj: any) => {
    setSelectedMatch(matchObj);
    setMatchModalTab("ozet");
    setMatchDetail(null);
    setMatchDetailLoading(true);
    try {
      const res = await fetch(`/api/match?eventId=${matchObj.fixture.id}&league=${selectedLeague}`);
      const data = await res.json();
      setMatchDetail(data);
    } catch {
      setMatchDetail({ events: [], stats: [], rosters: [], note: "Detay bilgisi yüklenemedi." });
    } finally {
      setMatchDetailLoading(false);
    }
  };

  const savePosts = (updated: any[]) => {
    setPosts(updated);
    try {
      localStorage.setItem("ftb_posts_v4", JSON.stringify(updated));
    } catch {}
  
    if (Array.isArray(updated) && updated.length > 0) {
      const latest = updated[0];
      fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entity: "post",
          id: latest.id,
          user_id: currentUser?.id || null,
          author_name: latest.author || currentUser?.username || "Anonim",
          author_role: latest.role || currentUser?.role || "Üye",
          category: latest.category || "Genel",
          title: latest.title || "",
          content: latest.content || "",
          formation: latest.formation || null,
          tags: Array.isArray(latest.tags) ? latest.tags : [],
          likes_count: Number(latest.likes || 0),
          comments: Array.isArray(latest.comments) ? latest.comments : [],
        }),
      }).catch(() => {});
    }
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setNewImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePublishPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canPublishContent || !newTitle.trim() || !newSummary.trim()) return;
    const created = {
      id: `user-${Date.now()}`,
      tab: newTab,
      author: currentUser.fullName,
      role: currentUser.role,
      time: "Az önce",
      title: newTitle.trim(),
      summary: newSummary.trim(),
      image: newImage.trim(),
      likes: 1,
      liked: true,
      isCustom: true,
      commentsList: [],
    };
    savePosts([created, ...posts]);
    setActiveTab(newTab);
    setNewTitle("");
    setNewSummary("");
    setNewImage("");
    setComposerOpen(false);
  };

  const handlePublishTacticBoard = (title: string, summary: string, board: TacticBoardData) => {
    if (!canPublishContent) {
      setAuthModalOpen(true);
      return;
    }
    fetch("/api/community", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity: "tactic",
        user_id: currentUser.id,
        author_name: currentUser.fullName || currentUser.username,
        name: title.trim(),
        formation: (board as any)?.formation || "4-3-3",
        notes: summary.trim(),
        board_state: board,
        is_public: true,
      }),
    }).catch(() => {});
    const created = {
      id: `tactic-${Date.now()}`,
      tab: "analizler",
      author: currentUser.fullName,
      role: currentUser.role,
      time: "Az önce",
      title,
      summary,
      image: "",
      tacticBoard: board,
      likes: 1,
      liked: true,
      isCustom: true,
      commentsList: [],
    };
    savePosts([created, ...posts]);
    setActiveTab("analizler");
    setActiveNav("Ana Sayfa");
  };

  const handleToggleLike = (postId: string) => {
    const existsInPosts = posts.some((p) => p.id === postId);
    if (existsInPosts) {
      const updated = posts.map((p) =>
        p.id === postId
          ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 }
          : p
      );
      savePosts(updated);
    } else {
      setApiNews((prev) =>
        prev.map((n) =>
          n.id === postId
            ? { ...n, liked: !n.liked, likes: n.liked ? n.likes - 1 : n.likes + 1 }
            : n
        )
      );
    }
  };

  const handleAddComment = (postId: string) => {
    if (!commentText.trim()) return;
    const commenterName = currentUser ? currentUser.fullName : "Ziyaretçi Üye";
    const newComment = { id: `c-${Date.now()}`, user: commenterName, text: commentText.trim() };
    const existsInPosts = posts.some((p) => p.id === postId);
    if (existsInPosts) {
      const updated = posts.map((p) =>
        p.id === postId ? { ...p, commentsList: [...(p.commentsList || []), newComment] } : p
      );
      savePosts(updated);
    } else {
      setApiNews((prev) =>
        prev.map((n) =>
          n.id === postId ? { ...n, commentsList: [...(n.commentsList || []), newComment] } : n
        )
      );
    }
    setCommentText("");
  };

  const handleDeleteComment = (postId: string, commentId: string) => {
    const updated = posts.map((p) =>
      p.id === postId
        ? { ...p, commentsList: (p.commentsList || []).filter((c: any) => c.id !== commentId) }
        : p
    );
    const targetPost = updated.find((p) => p.id === postId);
    if (targetPost) {
      fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entity: "post",
          id: targetPost.id,
          user_id: currentUser?.id || null,
          author_name: targetPost.author || "Anonim",
          author_role: targetPost.role ?? "Üye",
          category: targetPost.category || targetPost.tab || "Genel",
          title: targetPost.title || "",
          content: targetPost.content || targetPost.summary || "",
          formation: targetPost.formation || null,
          tags: Array.isArray(targetPost.tags) ? targetPost.tags : [],
          likes_count: Number(targetPost.likes || 0),
          comments: Array.isArray(targetPost.commentsList) ? targetPost.commentsList : [],
        }),
      }).catch(() => {});
    }
    savePosts(updated);
  };

  const handleSharePost = async (post: any) => {
    const shareText = `⚽ ${post.title}\n\n${post.summary}\n\n— Futbol Taktik Birader`;
    try {
      if (navigator.share) {
        await navigator.share({ title: post.title, text: shareText, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(`${shareText}\n${window.location.href}`);
      }
    } catch {
      try {
        await navigator.clipboard.writeText(shareText);
      } catch {}
    }
    setSharedId(post.id);
    setTimeout(() => setSharedId(null), 2500);
  };

  const handleDeletePost = (postId: string) => {
    const nextPosts = posts.filter((p) => p.id !== postId);
    setPosts(nextPosts);
    try {
      localStorage.setItem("ftb_posts_v4", JSON.stringify(nextPosts));
    } catch {}
    fetch(`/api/community?entity=post&id=${encodeURIComponent(postId)}`, {
      method: "DELETE",
    }).catch(() => {});
  };

  const fetchFootballData = async (leagueId: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/football?league=${leagueId}`);
      const data = await res.json();
      setMatches(data.matches || []);
      setStandings(data.standings || []);
      const safeNews = (data.news || []).map((n: any) => ({
        ...n,
        image: "",
        sourceLabel: "Kaynak: ESPN Spor Akışı",
      }));
      setApiNews(safeNews);
      setLiveCount(data.liveCount || 0);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFootballData(selectedLeague);
  }, [selectedLeague]);

  const currentLeagueObj = LEAGUES.find((l) => l.id === selectedLeague) || LEAGUES[0];

  const navItems = [
    { name: "Ana Sayfa", icon: HomeIcon },
    { name: "Taktik Rehberi", icon: BookOpen },
    { name: "Taktik Tahtası", icon: ClipboardList },
    { name: "Canlı Skor", icon: Radio },
    { name: "Fikstür", icon: Calendar },
    { name: "Puan Durumu", icon: Trophy },
    { name: "Takımlar", icon: Shield },
    { name: "Oyuncular", icon: Users },
    { name: "Haberler", icon: Newspaper },
    { name: "Forum", icon: MessageSquare },
  ];

  const topScoringTeams = [...standings]
    .sort((a, b) => (b.all?.goalsFor || 0) - (a.all?.goalsFor || 0))
    .slice(0, 5);

  const filteredPlayers = playersList.filter((p) => {
    const matchesPos = playerPosFilter === "Tümü" || p.position === playerPosFilter;
    const matchesSearch = p.name.toLowerCase().includes(playerSearch.toLowerCase());
    return matchesPos && matchesSearch;
  });

  const combinedPosts =
    activeTab === "haberler"
      ? [...posts.filter((p) => p.tab === "haberler"), ...apiNews]
      : posts.filter((p) => p.tab === activeTab);

  return (
    <div className="min-h-screen bg-[#0B0B0C] pb-24 text-white md:pb-8">

        <div className="mx-auto mb-3 flex max-w-6xl flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-900/80 px-3 py-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-orange-400">{customBrandName}</span>
            <span className="text-zinc-400">? 2026-2027 Canl? Merkez &amp; Forum</span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={brandInput}
              onChange={(e) => setBrandInput(e.target.value)}
              placeholder="Yeni site ad?n? yaz..."
              className="rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-xs text-white outline-none focus:border-orange-500"
            />
            <button
              type="button"
              onClick={async () => {
                const nextName = (brandInput || "").trim() || "Futbol Taktik Birader";
                setCustomBrandName(nextName);
                try {
                  await fetch("/api/live-ticker", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ site_name: nextName })
                  });
                } catch {}
              }}
              className="rounded-lg bg-orange-500 px-3 py-1 font-semibold text-black hover:bg-orange-400"
            >
              Ad? Kaydet
            </button>
            <button
              type="button"
              onClick={() => handleShareSite()}
              className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1 font-semibold text-white hover:bg-zinc-700"
            >
              {shareCopied ? "Link Kopyaland? ?" : "Siteyi Payla?"}
            </button>
          </div>
        </div>
      <header className="sticky top-0 z-40 shadow-2xl">
        <div className="border-b border-white/10 bg-[#09090B] px-4 py-1 text-[11px] text-gray-400">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between">
            <div className="flex items-center gap-2 overflow-hidden">
              <span className="shrink-0 rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-black uppercase text-white">
                CANLI AKIŞ
              </span>
              <p className="truncate text-gray-300">{[tickerText, ...(Array.isArray(apiNews) ? apiNews.map((n: any) => n?.title).filter(Boolean).slice(0, 4) : [])].filter(Boolean).join("  ?  ")}</p>
            </div>
            <div className="hidden shrink-0 items-center gap-4 md:flex">
              <span className="font-semibold text-orange-400">
                ● {liveCount > 0 ? `${liveCount} Maç Canlı` : `${currentLeagueObj.name} (${standings.length} Takım)`}
              </span>
              <span>futboltaktikbirader.com</span>
            </div>
          </div>
        </div>

        <div className="border-b border-orange-500/30 bg-gradient-to-r from-[#EA5B0C] via-[#9A3412] to-[#121215]">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="rounded-lg border border-white/15 bg-black/40 p-2 text-white xl:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <button onClick={() => setActiveNav("Ana Sayfa")} className="flex items-center gap-3 text-left group">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#EA5B0C] bg-[#141923] shadow-lg transition group-hover:scale-105">
                  <img
                    src="/ftb-logo.jpg"
                    alt="Futbol Taktik Birader"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="leading-tight">
                  <div className="text-sm font-black tracking-wide text-white">FUTBOL TAKTİK BİRADER</div>
                  <div className="text-[11px] font-medium text-orange-400/90">Taktik &amp; Analiz Platformu</div>
                </div>
              </button>
            </div>

            <nav className="hidden items-center gap-1 rounded-xl border border-white/10 bg-black/35 p-1 xl:flex">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.name;
                return (
                  <button
                    key={item.name}
                    onClick={() => setActiveNav(item.name)}
                    className={`flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold transition ${
                      active ? "bg-[#EA5B0C] text-white shadow-md shadow-orange-600/30" : "text-gray-200 hover:bg-white/10"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{item.name}</span>
                  </button>
                );
              })}
              {canAccessAdminPanel && (
                <button
                  onClick={() => setActiveNav("Admin Paneli")}
                  className={`flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-black transition ${
                    activeNav === "Admin Paneli"
                      ? "bg-red-600 text-white"
                      : "bg-red-600/20 text-red-300 hover:bg-red-600 hover:text-white"
                  }`}
                >
                  <Crown className="h-3.5 w-3.5" />
                  <span>Admin Paneli</span>
                </button>
              )}
            </nav>

            <div className="flex items-center gap-2">
              <button
                onClick={() => fetchFootballData(selectedLeague)}
                className="rounded-full border border-white/10 bg-black/40 p-2 text-white hover:border-orange-500/50"
                title="Verileri Yenile"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin text-orange-400" : ""}`} />
              </button>

              {canPublishContent && (
                <button
                  onClick={() => {
                    setActiveNav("Ana Sayfa");
                    setComposerOpen(true);
                  }}
                  className="hidden items-center gap-1.5 rounded-full bg-orange-600 px-3 py-1.5 text-xs font-bold text-white shadow-lg hover:bg-orange-500 sm:flex"
                >
                  <PlusCircle className="h-4 w-4" />
                  <span>Analiz Yaz</span>
                </button>
              )}

              {currentUser ? (
                <div className="flex items-center gap-2 rounded-full border border-white/15 bg-black/60 py-1 pl-3 pr-1.5 text-xs">
                  <span className="max-w-[100px] truncate font-bold text-white">{currentUser.fullName}</span>
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] font-black ${getRoleBadgeStyle(currentUser.role)}`}>
                    {currentUser.role}
                  </span>
                  <button
                    onClick={handleLogout}
                    className="rounded-full bg-white/10 p-1.5 text-gray-300 hover:bg-red-600 hover:text-white"
                    title="Çıkış Yap"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setAuthModalOpen(true)}
                  className="flex items-center gap-1.5 rounded-full bg-black/70 px-3.5 py-1.5 text-xs font-bold text-white border border-orange-400/50 hover:bg-orange-600"
                >
                  <LogIn className="h-3.5 w-3.5 text-orange-400" />
                  <span>Giriş / Kayıt</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-b border-white/15 bg-[#121215] p-3 xl:hidden">
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.name}
                    onClick={() => {
                      setActiveNav(item.name);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold ${
                      activeNav === item.name ? "bg-[#EA5B0C] text-white" : "bg-white/5 text-gray-300"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.name}</span>
                  </button>
                );
              })}
              {canAccessAdminPanel && (
                <button
                  onClick={() => {
                    setActiveNav("Admin Paneli");
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-xs font-black text-white"
                >
                  <Crown className="h-4 w-4" />
                  <span>Admin Paneli</span>
                </button>
              )}
            </div>
          </div>
        )}

        <div className="border-b border-white/10 bg-[#141417]/95 px-4 py-1.5">
          <div className="mx-auto flex max-w-[1440px] items-center gap-2 overflow-x-auto text-xs">
            <span className="shrink-0 font-bold text-orange-500">Lig Seç:</span>
            {LEAGUES.map((l) => (
              <button
                key={l.id}
                onClick={() => setSelectedLeague(l.id)}
                className={`shrink-0 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                  selectedLeague === l.id ? "bg-orange-600 text-white" : "bg-white/5 text-gray-300 hover:bg-orange-500/20"
                }`}
              >
                {l.name}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-4 px-3 pt-4 sm:px-4 lg:grid-cols-12">
        <aside className="hidden space-y-4 lg:col-span-2 lg:block">
          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#161618]">
            <div className="border-b border-white/10 bg-gradient-to-r from-orange-600/25 to-transparent px-3.5 py-2.5">
              <h2 className="text-sm font-bold text-orange-400">Ligler</h2>
            </div>
            <ul className="divide-y divide-white/5 p-1.5">
              {LEAGUES.map((league) => (
                <li key={league.id}>
                  <button
                    onClick={() => setSelectedLeague(league.id)}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                      selectedLeague === league.id ? "bg-orange-500/20 font-bold text-white" : "text-gray-300 hover:bg-white/5"
                    }`}
                  >
                    <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded text-[9px] font-black text-white ${league.color}`}>
                      {league.badge}
                    </span>
                    <span className="truncate">{league.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-orange-500/40 bg-gradient-to-b from-[#23140B] to-[#161618] p-4 text-center">
            <Crown className="mx-auto mb-2 h-6 w-6 text-orange-500" />
            <h3 className="text-sm font-bold text-white">Taktik ve Analiz Stüdyosu</h3>
            <p className="mt-1.5 text-[11px] text-gray-400">Toplu ve topsuz oyun planını sahada çiz, paylaş!</p>
            <button
              onClick={() => setActiveNav("Taktik Tahtası")}
              className="mt-3 w-full rounded-lg bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-500"
            >
              Taktik Tahtasını Aç
            </button>
          </div>
        </aside>

        <main className="space-y-4 lg:col-span-7">
          {/* FTB_LIVE_TICKER_STRIP */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#10141D]/90 px-4 py-2.5 text-xs text-white">
            <div className="flex items-center gap-2 font-bold">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="uppercase tracking-wider text-orange-400">Canlı Skor &amp; Fikstür</span>
              <LeagueLogoBadge id={selectedLeague} name={currentLeagueObj?.name} />
              <span className="text-gray-200">{currentLeagueObj?.name || "Lig"}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveNav("Canlı Skor")}
                className="rounded-lg bg-white/10 px-2.5 py-1 font-semibold text-white hover:bg-[#EA5B0C]"
              >
                Günün Canlı Maçları
              </button>
              <button
                type="button"
                onClick={() => setActiveNav("Fikstür")}
                className="rounded-lg bg-white/10 px-2.5 py-1 font-semibold text-white hover:bg-[#EA5B0C]"
              >
                ?leri D?nem Fikstür
              </button>
            </div>
          </div>

          {activeNav === "Forum" && (
            <section className="space-y-4 rounded-3xl border border-amber-500/25 bg-gradient-to-b from-[#141925] via-[#0F131D] to-[#0B0E15] p-5 text-white shadow-[0_20px_60px_rgba(0,0,0,0.55)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-black uppercase tracking-widest text-emerald-300">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                    CANLI SOHBET
                  </span>
                  <div>
                    <h2 className="text-base font-black tracking-wide text-white">
                      {"Canlı Taraftar Sohbeti"}
                    </h2>
                    <p className="text-xs text-slate-400">
                      {"Anlık sohbet akışı ? Maç Önü, Maç Sonu ve Genel Sohbet"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 rounded-2xl border border-white/10 bg-black/50 p-1 text-xs font-bold">
                  {[
                    { id: "on", label: "Maç Önü" },
                    { id: "son", label: "Maç Sonu" },
                    { id: "genel", label: "Genel Sohbet" },
                  ].map((room) => (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => setForumRoom(room.id as "on" | "son" | "genel")}
                      className={`rounded-xl px-3.5 py-2 transition-all ${
                        forumRoom === room.id
                          ? "bg-gradient-to-r from-[#EA5B0C] to-[#FF7A1A] text-white shadow-lg shadow-orange-600/25"
                          : "text-slate-300 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {room.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="max-h-[430px] space-y-2.5 overflow-y-auto rounded-2xl border border-white/10 bg-[#080B11]/90 p-4">
                {(() => {
                  const roomPosts = (Array.isArray(posts) ? posts : [])
                    .filter((item: any) => {
                      const cat = String(item?.category || "").toLowerCase().trim();
                      const target = "forum-" + forumRoom;
                      if (cat === target) return true;
                      if (forumRoom === "on" && (cat.includes("ön") || cat.includes("on"))) return true;
                      if (forumRoom === "son" && cat.includes("son")) return true;
                      if (forumRoom === "genel" && (cat.includes("genel") || cat === "sohbet" || cat === "")) return true;
                      return false;
                    })
                    .slice()
                    .reverse();

                  if (roomPosts.length === 0) {
                    return (
                      <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] py-10 text-center text-xs text-slate-400">
                        {"Bu odada henüz mesaj yok. İlk mesajı yazarak canlı sohbeti başlat!"}
                      </div>
                    );
                  }

                  return roomPosts.map((post: any, idx: number) => (
                    <div
                      key={post?.id || idx}
                      className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs transition hover:border-amber-500/35 hover:bg-white/[0.05]"
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#EA5B0C]/30 to-amber-500/10 text-xs font-black text-orange-300 ring-1 ring-orange-500/30">
                        {String(post?.author_name || "T").slice(0, 1).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-orange-300">
                              {post?.author_name || "Anonim"}
                            </span>
                            <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                              {post?.author_role || "Üye"}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-500">
                            {post?.created_at
                              ? new Date(post.created_at).toLocaleTimeString("tr-TR", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })
                              : ""}
                          </span>
                        </div>
                        <p className="mt-1 break-words leading-relaxed text-slate-100">
                          {post?.content || post?.title}
                        </p>
                      </div>
                    </div>
                  ));
                })()}
              </div>

              <div className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-black/50 p-2">
                <input
                  type="text"
                  value={forumInput}
                  onChange={(e) => setForumInput(e.target.value)}
                  onKeyDown={async (e) => {
                    if (e.key === "Enter" && !e.shiftKey && forumInput.trim() && !forumSending) {
                      e.preventDefault();
                      const text = forumInput.trim();
                      setForumSending(true);
                      try {
                        const res = await fetch("/api/community", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            entity: "post",
                            user_id: currentUser?.id || null,
                            author_name: currentUser?.fullName || currentUser?.username || "Taraftar",
                            author_role: currentUser?.role ?? "Üye",
                            category: "forum-" + forumRoom,
                            title: text.slice(0, 60),
                            content: text,
                          }),
                        });
                        const data = await res.json();
                        if (res.ok && data?.post) {
                          setPosts((prev: any[]) => [data.post, ...(Array.isArray(prev) ? prev : [])]);
                          setForumInput("");
                        }
                      } finally {
                        setForumSending(false);
                      }
                    }
                  }}
                  placeholder={"Canlı sohbete mesaj yaz (Enter ile gönder)..."}
                  className="flex-1 rounded-xl border border-white/10 bg-[#0D1119] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 transition focus:border-[#EA5B0C] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={forumSending || !forumInput.trim()}
                  onClick={async () => {
                    const text = forumInput.trim();
                    if (!text) return;
                    setForumSending(true);
                    try {
                      const res = await fetch("/api/community", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          entity: "post",
                          user_id: currentUser?.id || null,
                          author_name: currentUser?.fullName || currentUser?.username || "Taraftar",
                          author_role: currentUser?.role ?? "Üye",
                          category: "forum-" + forumRoom,
                          title: text.slice(0, 60),
                          content: text,
                        }),
                      });
                      const data = await res.json();
                      if (res.ok && data?.post) {
                        setPosts((prev: any[]) => [data.post, ...(Array.isArray(prev) ? prev : [])]);
                        setForumInput("");
                      }
                    } finally {
                      setForumSending(false);
                    }
                  }}
                  className="rounded-xl bg-gradient-to-r from-[#EA5B0C] to-[#FF7A1A] px-5 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-orange-600/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {forumSending ? "..." : "Gönder"}
                </button>
              </div>
            </section>
          )}
          {(activeNav === "Canlı Skor" || activeNav === "Fikstür") && (
            <section className="space-y-4 rounded-3xl border border-amber-500/25 bg-gradient-to-b from-[#141925] via-[#0F131D] to-[#0B0E15] p-5 text-white shadow-[0_20px_60px_rgba(0,0,0,0.55)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <LeagueLogoBadge id={selectedLeague} name={currentLeagueObj?.name} />
                  <div>
                    <h2 className="text-base font-black uppercase tracking-wide text-white">
                      {activeNav === "Canlı Skor"
                        ? "Canlı Skor Merkezi"
                        : "Tam Fikstür Listesi (İleri Tarihli)"}
                    </h2>
                    <p className="text-xs text-slate-400">
                      {currentLeagueObj?.name || "Lig"} ?{" "}
                      {activeNav === "Canlı Skor"
                        ? "Günün maçları ve anlık skor durumu"
                        : "Tarihi ileri olsa bile tüm fikstür maçları"}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={matchTeamFilter}
                    onChange={(e) => setMatchTeamFilter(e.target.value)}
                    placeholder={"Takım ara..."}
                    className="rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-white placeholder-slate-500 transition focus:border-[#EA5B0C] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setActiveNav("Canlı Skor")}
                    className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                      activeNav === "Canlı Skor"
                        ? "bg-gradient-to-r from-[#EA5B0C] to-[#FF7A1A] text-white shadow-lg shadow-orange-600/25"
                        : "border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    {"Canlı Skor"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveNav("Fikstür")}
                    className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                      activeNav === "Fikstür"
                        ? "bg-gradient-to-r from-[#EA5B0C] to-[#FF7A1A] text-white shadow-lg shadow-orange-600/25"
                        : "border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    {"Tüm Fikstür"}
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                {(Array.isArray(matches) ? matches : [])
                  .filter((m: any) => {
                    const homeName = String(m?.teams?.home.name || m?.homeTeam || "").toLowerCase();
                    const awayName = String(m?.teams?.away?.name || m?.awayTeam || "").toLowerCase();
                    const q = matchTeamFilter.trim().toLowerCase();
                    if (q && !homeName.includes(q) && !awayName.includes(q)) return false;
                    return true;
                  })
                  .map((m: any, idx: number) => {
                    const homeName = m?.teams?.home.name || m?.homeTeam || "Ev Sahibi";
                    const awayName = m?.teams?.away?.name || m?.awayTeam || "Deplasman";
                    const homeLogo = m?.teams?.home.logo || m?.homeLogo || "";
                    const awayLogo = m?.teams?.away?.logo || m?.awayLogo || "";
                    const scoreText =
                      m?.goals?.home !== null && m?.goals?.home !== undefined
                        ? `${m.goals.home} - ${m.goals.away ?? 0}`
                        : m?.score || "vs";
                    const dateRaw = m?.fixture.date || m?.date || "";
                    const dateLabel = dateRaw
                      ? new Date(dateRaw).toLocaleString("tr-TR", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "Planlandı";
                    const statusLabel = m?.fixture.status?.short || m?.status || "Program";

                    return (
                      <div
                        key={m?.fixture.id || m?.id || idx}
                        className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-black/40 px-4 py-3.5 text-xs transition hover:border-amber-500/40 hover:bg-white/[0.04]"
                      >
                        <div className="flex min-w-0 flex-1 items-center justify-end gap-2.5 text-right">
                          <span className="truncate font-bold text-white">{homeName}</span>
                          {homeLogo ? (
                            <img src={homeLogo} alt={homeName} className="h-6 w-6 shrink-0 object-contain" />
                          ) : null}
                        </div>

                        <div className="flex shrink-0 flex-col items-center px-2">
                          <span className="rounded-lg border border-orange-500/30 bg-[#EA5B0C]/20 px-3 py-1 font-black text-orange-300">
                            {scoreText}
                          </span>
                          <span className="mt-1 text-[10px] text-slate-400">
                            {dateLabel} ? {statusLabel}
                          </span>
                        </div>

                        <div className="flex min-w-0 flex-1 items-center justify-start gap-2.5 text-left">
                          {awayLogo ? (
                            <img src={awayLogo} alt={awayName} className="h-6 w-6 shrink-0 object-contain" />
                          ) : null}
                          <span className="truncate font-bold text-white">{awayName}</span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </section>
          )}
          {activeNav === "Admin Paneli" && canAccessAdminPanel && (
            <AdminPanel
              currentUser={currentUser}
              users={users}
              onUpdateUsers={handleUpdateUsers}
              posts={posts}
              onDeletePost={handleDeletePost}
              onDeleteComment={handleDeleteComment}
              tickerText={tickerText}
              onUpdateTicker={(val) => {
                setTickerText(val);
                try {
                  localStorage.setItem("ftb_ticker", val);
                } catch {}
                if ((window as any).__ftbTickerSaveTimer) {
                  clearTimeout((window as any).__ftbTickerSaveTimer);
                }
                (window as any).__ftbTickerSaveTimer = setTimeout(() => {
                  fetch("/api/live-ticker", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      live_ticker_text: val,
                      ticker_active: true,
                      ticker_badge: "CANLI",
                      updated_by: currentUser?.username || "Admin",
                    }),
                  }).catch(() => {});
                }, 400);
              }}
              heroTitle={heroTitle}
              onUpdateHeroTitle={(val) => {
                setHeroTitle(val);
                try {
                  localStorage.setItem("ftb_hero_title", val);
                } catch {}
              }}
            />
          )}

          {activeNav === "Taktik Rehberi" && (
            <section className="space-y-4 rounded-xl border border-white/10 bg-[#161618] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div>
                  <h1 className="text-base font-black text-orange-400 sm:text-lg">
                    Modern Futbol Taktik Rehberi (Toplu ve Topsuz Oyun Sistemleri)
                  </h1>
                  <p className="text-xs text-gray-400">
                    Dünya futbolundaki temel oyun sistemlerinin toplu ve topsuz fazlardaki işleyişini incele.
                  </p>
                </div>
                <button
                  onClick={() => setActiveNav("Taktik Tahtası")}
                  className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  Taktik Tahtasında Dene →
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {TACTIC_GUIDES.map((guide) => (
                  <div key={guide.id} className="rounded-xl border border-white/10 bg-[#1E1E22] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-[#EA5B0C] px-2.5 py-1 text-xs font-black text-white">
                          {guide.formation}
                        </span>
                        <h2 className="text-sm font-black text-white sm:text-base">{guide.title}</h2>
                      </div>
                      <span className="text-[11px] font-semibold text-orange-400">{guide.level}</span>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="rounded-lg border border-emerald-500/25 bg-emerald-950/20 p-3">
                        <span className="mb-1 flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                          <CircleDot className="h-3.5 w-3.5" /> Toplu Oyunda (Hücum / Çıkış)
                        </span>
                        <p className="text-xs leading-relaxed text-gray-300">{guide.inPossession}</p>
                      </div>
                      <div className="rounded-lg border border-red-500/25 bg-red-950/20 p-3">
                        <span className="mb-1 flex items-center gap-1.5 text-xs font-bold text-red-400">
                          <Shield className="h-3.5 w-3.5" /> Topsuz Oyunda (Baskı / Blok)
                        </span>
                        <p className="text-xs leading-relaxed text-gray-300">{guide.outPossession}</p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-xs">
                      <span className="text-gray-400">
                        <strong className="text-white">Kilit Oyuncu Profilleri:</strong> {guide.keyRoles}
                      </span>
                      <button
                        onClick={() => setActiveNav("Taktik Tahtası")}
                        className="font-bold text-emerald-400 hover:underline"
                      >
                        Sahada Dizilişi Aç →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeNav === "Taktik Tahtası" && (
            <TaktikTahtasi onPublishTactic={handlePublishTacticBoard} />
          )}

          {activeNav === "Oyuncular" && (
            <section className="space-y-4 rounded-xl border border-white/10 bg-[#161618] p-5">
              <div className="border-b border-white/10 pb-3">
                <h1 className="text-base font-black text-orange-400 sm:text-lg">
                  {currentLeagueObj.name} - Futbolcu Kadroları ve Profilleri
                </h1>
                <p className="text-xs text-gray-400">
                  Kulüp seçerek kadroyu görüntüle; oyuncuya tıklayarak doğum tarihi, yaş, boy ve mevki bilgilerini aç.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-gray-400">Kulüp Seç</label>
                  <select
                    value={selectedRosterTeamId}
                    onChange={(e) => {
                      setSelectedRosterTeamId(e.target.value);
                      fetchPlayersData(selectedLeague, e.target.value);
                    }}
                    className="w-full rounded-lg border border-white/15 bg-black/60 px-3 py-2 text-xs font-bold text-white outline-none focus:border-orange-500"
                  >
                    {rosterTeams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.fullName || t.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold text-gray-400">Futbolcu Ara</label>
                  <input
                    type="text"
                    value={playerSearch}
                    onChange={(e) => setPlayerSearch(e.target.value)}
                    placeholder="Futbolcu adı yaz..."
                    className="w-full rounded-lg border border-white/15 bg-black/60 px-3 py-2 text-xs text-white outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 text-xs">
                {["Tümü", "Kaleci", "Defans", "Orta Saha", "Forvet"].map((pos) => (
                  <button
                    key={pos}
                    onClick={() => setPlayerPosFilter(pos)}
                    className={`rounded-lg px-3 py-1.5 font-bold transition ${
                      playerPosFilter === pos ? "bg-[#EA5B0C] text-white" : "bg-white/5 text-gray-300 hover:bg-white/10"
                    }`}
                  >
                    {pos}
                  </button>
                ))}
              </div>

              {playersLoading ? (
                <div className="py-12 text-center text-xs text-gray-400">
                  Seçilen kulübün güncel futbolcu kadrosu yükleniyor...
                </div>
              ) : filteredPlayers.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-black/30 p-8 text-center text-xs text-gray-400">
                  Bu lig/takım için kadro verisi bulunamadı veya arama kriterine uyan oyuncu yok.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                  {filteredPlayers.map((pl) => (
                    <div
                      key={pl.id}
                      onClick={() => setSelectedPlayerModal(pl)}
                      className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-[#1E1E22] p-3.5 transition hover:border-orange-500/60"
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-orange-500/40 bg-black/60 text-sm font-black text-orange-400">
                        #{pl.jersey}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-xs font-black text-white sm:text-sm">{pl.name}</h3>
                        <span className="mt-0.5 inline-block rounded bg-orange-600/20 px-2 py-0.5 text-[10px] font-bold text-orange-400">
                          {pl.position}
                        </span>
                        <div className="mt-1.5 flex items-center gap-2 text-[11px] text-gray-400">
                          <span>Yaş: {pl.age}</span>
                          <span>•</span>
                          <span className="truncate">{pl.nationality}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {activeNav === "Puan Durumu" && (
            <section className="overflow-hidden rounded-xl border border-white/10 bg-[#161618]">
              <div className="flex items-center justify-between border-b border-white/10 bg-[#1E1E22] px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <Trophy className="h-5 w-5 text-orange-500" />
                  <h1 className="text-base font-black text-white">
                    {currentLeagueObj.name} - Tam Puan Durumu ({standings.length} Takım)
                  </h1>
                </div>
                <span className="rounded bg-orange-600/20 px-2.5 py-1 text-xs font-bold text-orange-400">2026-2027</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 bg-black/30 text-gray-400">
                      <th className="py-3 pl-4 pr-2">#</th>
                      <th className="py-3">Takım</th>
                      <th className="py-3 text-center">O</th>
                      <th className="py-3 text-center">G</th>
                      <th className="py-3 text-center">B</th>
                      <th className="py-3 text-center">M</th>
                      <th className="py-3 text-center">A</th>
                      <th className="py-3 text-center">Y</th>
                      <th className="py-3 text-center">AV</th>
                      <th className="py-3 pr-4 text-right text-orange-400">P</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {standings.map((row) => (
                      <tr
                        key={row.team.id}
                        onClick={() => setSelectedTeam(row)}
                        className="cursor-pointer transition hover:bg-white/5"
                      >
                        <td className="py-3 pl-4 pr-2 font-black text-gray-300">{row.rank}</td>
                        <td className="flex items-center gap-2.5 py-3 font-bold text-white">
                          <img src={row.team.logo} alt="" className="h-6 w-6 object-contain" />
                          <span>{row.team.fullName || row.team.name}</span>
                        </td>
                        <td className="py-3 text-center text-gray-300">{row.all?.played}</td>
                        <td className="py-3 text-center text-emerald-400">{row.all?.win}</td>
                        <td className="py-3 text-center text-gray-400">{row.all?.draw}</td>
                        <td className="py-3 text-center text-red-400">{row.all?.lose}</td>
                        <td className="py-3 text-center text-gray-300">{row.all?.goalsFor}</td>
                        <td className="py-3 text-center text-gray-300">{row.all?.goalsAgainst}</td>
                        <td className="py-3 text-center font-semibold text-gray-200">{row.all?.goalDiff}</td>
                        <td className="py-3 pr-4 text-right text-sm font-black text-white">{row.points}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {(activeNav === "Canlı Skor" || activeNav === "Fikstür") && (
            <section className="overflow-hidden rounded-xl border border-white/10 bg-[#161618]">
              <div className="flex items-center justify-between border-b border-white/10 bg-[#1E1E22] px-5 py-4">
                <h1 className="text-base font-black text-white">
                  {currentLeagueObj.name} - {activeNav}
                </h1>
                <span className="text-xs text-gray-400">{matches.length} Karşılaşma</span>
              </div>
              <div className="divide-y divide-white/10 p-4">
                {matches.map((m) => (
                  <div
                    key={m.fixture.id}
                    onClick={() => openMatchDetails(m)}
                    className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-3.5 transition hover:bg-white/5"
                  >
                    <div className="flex w-24 items-center gap-2 text-xs">
                      <span className="rounded bg-orange-600/20 px-2 py-0.5 font-extrabold text-orange-400">
                        {m.fixture.status.short}
                      </span>
                      <span className="text-[11px] text-gray-500">{m.fixture.date}</span>
                    </div>
                    <div className="flex flex-1 items-center justify-end gap-2.5 text-right">
                      <span className="text-xs font-bold text-white sm:text-sm">{m.teams.home.name}</span>
                      <img src={m.teams.home.logo} alt="" className="h-7 w-7 object-contain" />
                    </div>
                    <div className="mx-4 rounded-lg bg-black/50 px-3 py-1.5 text-sm font-black text-orange-400">
                      {m.goals.home} - {m.goals.away}
                    </div>
                    <div className="flex flex-1 items-center justify-start gap-2.5 text-left">
                      <img src={m.teams.away.logo} alt="" className="h-7 w-7 object-contain" />
                      <span className="text-xs font-bold text-white sm:text-sm">{m.teams.away.name}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeNav === "Takımlar" && (
            <section className="rounded-xl border border-white/10 bg-[#161618] p-5">
              <h1 className="mb-4 border-b border-white/10 pb-3 text-base font-black text-white">
                {currentLeagueObj.name} Kulüpleri ({standings.length})
              </h1>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {standings.map((row) => (
                  <div
                    key={row.team.id}
                    onClick={() => setSelectedTeam(row)}
                    className="flex cursor-pointer flex-col items-center rounded-xl border border-white/10 bg-[#1E1E22] p-4 text-center transition hover:border-orange-500/60"
                  >
                    <img src={row.team.logo} alt="" className="h-14 w-14 object-contain" />
                    <h3 className="mt-3 text-xs font-bold text-white">{row.team.fullName || row.team.name}</h3>
                    <span className="mt-1 rounded bg-white/5 px-2 py-0.5 text-[11px] text-orange-400">
                      {row.rank}. Sıra • {row.points} P
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeNav === "Haberler" && (
            <section className="rounded-xl border border-white/10 bg-[#161618] p-5">
              <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                <h1 className="text-base font-black text-orange-400">Son Futbol Haberleri (TR)</h1>
              </div>
              <div className="space-y-4">
                {[...posts.filter((p) => p.tab === "haberler"), ...apiNews].map((post) => (
                  <div key={post.id} className="rounded-xl border border-white/10 bg-[#1E1E22] p-4">
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span className="font-bold text-orange-400">{post.author}</span>
                      <span>{post.time}</span>
                    </div>
                    <h2 className="mt-2 text-base font-bold text-white">{post.title}</h2>
                    <p className="mt-1.5 text-xs text-gray-300">{post.summary}</p>
                    {post.sourceLabel && (
                      <span className="mt-2 inline-block text-[10px] text-gray-500">{post.sourceLabel}</span>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeNav === "Ana Sayfa" && (
            <>
              <section className="rounded-xl border border-white/10 bg-[#161618] p-3">
                <div className="mb-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-orange-500" />
                    <h2 className="text-sm font-bold text-white">{currentLeagueObj.name} - Maçlar (İstatistik İçin Tıkla)</h2>
                  </div>
                  <button
                    onClick={() => setActiveNav("Fikstür")}
                    className="flex items-center gap-1 text-xs text-gray-400 hover:text-orange-400"
                  >
                    Tüm Fikstür <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="flex gap-2.5 overflow-x-auto pb-1">
                  {matches.map((m) => (
                    <div
                      key={m.fixture.id}
                      onClick={() => openMatchDetails(m)}
                      className="min-w-[190px] flex-1 cursor-pointer rounded-lg border border-white/10 bg-[#1E1E22] p-2.5 transition hover:border-orange-500/60"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <span className="rounded bg-zinc-700 px-1.5 py-0.5 text-[10px] font-extrabold text-gray-300">
                          {m.fixture.status.short}
                        </span>
                        <span className="text-[10px] text-gray-400">{m.fixture.date}</span>
                      </div>
                      <div className="flex items-center justify-between gap-1 text-center">
                        <div className="flex flex-1 flex-col items-center">
                          <img src={m.teams.home.logo} alt="" className="h-7 w-7 object-contain" />
                          <span className="mt-1 line-clamp-1 text-[11px] font-medium text-gray-200">
                            {m.teams.home.name}
                          </span>
                        </div>
                        <div className="px-1 text-sm font-black text-white">
                          {m.goals.home} - {m.goals.away}
                        </div>
                        <div className="flex flex-1 flex-col items-center">
                          <img src={m.teams.away.logo} alt="" className="h-7 w-7 object-contain" />
                          <span className="mt-1 line-clamp-1 text-[11px] font-medium text-gray-200">
                            {m.teams.away.name}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-r from-orange-950/90 via-black/75 to-amber-900/40 p-6 sm:p-8">
                <div className="relative z-10 max-w-xl">
                  <span className="inline-block rounded bg-[#EA5B0C] px-2.5 py-1 text-[11px] font-extrabold uppercase text-white">
                    2026-2027 SEZONU
                  </span>
                  <h1 className="mt-3 text-2xl font-black text-white sm:text-4xl">{heroTitle}</h1>
                  <p className="mt-3 text-xs text-gray-300 sm:text-sm">
                    Süper Lig ve Avrupa liglerinden canlı maç verileri, futbolcu profilleri, toplu/topsuz oyun taktik rehberi ve interaktif saha tahtası tek ekranda.
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button
                      onClick={() => setActiveNav("Taktik Tahtası")}
                      className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 sm:text-sm"
                    >
                      <ClipboardList className="h-4 w-4" /> Taktik Tahtasını Aç
                    </button>
                    <button
                      onClick={() => setActiveNav("Taktik Rehberi")}
                      className="flex items-center gap-1.5 rounded-lg bg-[#EA5B0C] px-4 py-2.5 text-xs font-bold text-white hover:bg-orange-600 sm:text-sm"
                    >
                      <BookOpen className="h-4 w-4" /> Taktik Rehberi
                    </button>
                    {canPublishContent && (
                      <button
                        onClick={() => setComposerOpen(!composerOpen)}
                        className="flex items-center gap-1.5 rounded-lg border border-white/20 bg-black/50 px-4 py-2.5 text-xs font-bold text-white hover:border-orange-500 sm:text-sm"
                      >
                        <PlusCircle className="h-4 w-4 text-orange-400" />
                        Analiz Yaz
                      </button>
                    )}
                  </div>
                </div>
              </section>

              {composerOpen && canPublishContent && (
                <form
                  onSubmit={handlePublishPost}
                  className="rounded-xl border border-orange-500/50 bg-[#1B1715] p-4 shadow-xl"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-black text-orange-400">
                      Yeni İçerik Yayınla ({currentUser.fullName} • {currentUser.role})
                    </h3>
                    <button type="button" onClick={() => setComposerOpen(false)}>
                      <X className="h-4 w-4 text-gray-400" />
                    </button>
                  </div>

                  <div className="mb-3 grid grid-cols-3 gap-2 text-xs">
                    {[
                      { id: "konusmalar", label: "Maç Sonu Konuşması" },
                      { id: "analizler", label: "Taktik Analiz" },
                      { id: "haberler", label: "Maç Öncesi / Haber" },
                    ].map((cat) => (
                      <button
                        type="button"
                        key={cat.id}
                        onClick={() => setNewTab(cat.id)}
                        className={`rounded-lg py-2 font-bold transition ${
                          newTab === cat.id ? "bg-orange-600 text-white" : "bg-black/40 text-gray-300"
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Başlık yaz..."
                    className="mb-2.5 w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white outline-none focus:border-orange-500"
                  />

                  <textarea
                    required
                    rows={3}
                    value={newSummary}
                    onChange={(e) => setNewSummary(e.target.value)}
                    placeholder="Analiz detaylarını veya maç sonu yorumunu buraya yaz..."
                    className="mb-3 w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white outline-none focus:border-orange-500"
                  />

                  <div className="mb-3 rounded-lg border border-dashed border-white/20 bg-black/30 p-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-bold text-white hover:bg-orange-600">
                        <ImageIcon className="h-3.5 w-3.5 text-orange-400" />
                        <span>Cihazdan Fotoğraf Seç</span>
                        <input type="file" accept="image/*" onChange={handleImageFile} className="hidden" />
                      </label>
                      <input
                        type="text"
                        value={newImage.startsWith("data:") ? "" : newImage}
                        onChange={(e) => setNewImage(e.target.value)}
                        placeholder="veya kendi görsel bağlantını (URL) yapıştır..."
                        className="flex-1 rounded-lg border border-white/10 bg-black/50 px-3 py-1.5 text-xs text-white outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="flex items-center gap-1.5 rounded-lg bg-[#EA5B0C] px-4 py-2 text-xs font-bold text-white hover:bg-orange-600"
                    >
                      <Send className="h-3.5 w-3.5" /> Yayına Al
                    </button>
                  </div>
                </form>
              )}

              <section className="overflow-hidden rounded-xl border border-white/10 bg-[#161618]">
                <div className="grid grid-cols-3 border-b border-white/10 text-xs font-bold sm:text-sm">
                  <button
                    onClick={() => setActiveTab("konusmalar")}
                    className={`flex items-center justify-center gap-2 py-3 transition ${
                      activeTab === "konusmalar" ? "bg-[#EA5B0C] text-white" : "text-gray-400 hover:bg-white/5"
                    }`}
                  >
                    <MessageSquare className="h-4 w-4" />
                    Maç Sonu Konuşmaları
                  </button>
                  <button
                    onClick={() => setActiveTab("analizler")}
                    className={`flex items-center justify-center gap-2 py-3 transition ${
                      activeTab === "analizler" ? "bg-[#EA5B0C] text-white" : "text-gray-400 hover:bg-white/5"
                    }`}
                  >
                    <LineChart className="h-4 w-4" />
                    Taktik Analizler
                  </button>
                  <button
                    onClick={() => setActiveTab("haberler")}
                    className={`flex items-center justify-center gap-2 py-3 transition ${
                      activeTab === "haberler" ? "bg-[#EA5B0C] text-white" : "text-gray-400 hover:bg-white/5"
                    }`}
                  >
                    <Newspaper className="h-4 w-4" />
                    Son Haberler (TR)
                  </button>
                </div>

                <div className="divide-y divide-white/10 p-4">
                  {combinedPosts.map((post) => (
                    <article key={post.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex flex-col justify-between gap-4 sm:flex-row">
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-600 text-xs font-black text-white">
                                FB
                              </div>
                              <div>
                                <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                                  <span>{post.author}</span>
                                  {post.role && (
                                    <span className={`rounded border px-1.5 py-0.2 text-[9px] font-black ${getRoleBadgeStyle(post.role)}`}>
                                      {post.role}
                                    </span>
                                  )}
                                  <CheckCircle2 className="h-3.5 w-3.5 text-orange-500" />
                                </div>
                                <span className="text-[11px] text-gray-500">{post.time}</span>
                              </div>
                            </div>
                            {(post.isCustom || canAccessAdminPanel) && (
                              <button
                                onClick={() => handleDeletePost(post.id)}
                                className="text-gray-500 hover:text-red-400"
                                title="Yazıyı Sil"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                          <h3 className="mt-2.5 text-base font-bold text-white">{post.title}</h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-gray-400">{post.summary}</p>

                          {post.tacticBoard && <PitchMiniPreview board={post.tacticBoard} />}

                          {post.sourceLabel && (
                            <p className="mt-2 text-[10px] font-medium text-gray-500">{post.sourceLabel}</p>
                          )}

                          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-gray-400">
                            <button
                              onClick={() => handleToggleLike(post.id)}
                              className={`flex items-center gap-1 transition ${
                                post.liked ? "font-bold text-orange-400" : "hover:text-white"
                              }`}
                            >
                              <ThumbsUp className="h-3.5 w-3.5" /> {post.likes}
                            </button>
                            <button
                              onClick={() =>
                                setOpenCommentsId(openCommentsId === post.id ? null : post.id)
                              }
                              className="flex items-center gap-1 hover:text-white"
                            >
                              <MessageSquare className="h-3.5 w-3.5" />{" "}
                              {(post.commentsList?.length || 0)} Yorum
                            </button>
                            <button
                              onClick={() => handleSharePost(post)}
                              className={`flex items-center gap-1 transition ${
                                sharedId === post.id ? "font-bold text-emerald-400" : "hover:text-white"
                              }`}
                            >
                              {sharedId === post.id ? (
                                <>
                                  <Check className="h-3.5 w-3.5" /> Kopyalandı!
                                </>
                              ) : (
                                <>
                                  <Share2 className="h-3.5 w-3.5" /> Paylaş
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        {!post.tacticBoard && (
                          <div className="flex h-32 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-gradient-to-br from-orange-600/30 via-zinc-900 to-red-900/30 text-center sm:w-48">
                            {post.image ? (
                              <img src={post.image} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <div className="p-3">
                                <span className="block text-[10px] font-black tracking-widest text-orange-500">
                                  FUTBOL TAKTİK BİRADER
                                </span>
                                <span className="mt-1 block text-xs font-extrabold uppercase text-white">
                                  {activeTab === "konusmalar"
                                    ? "Maç Sonu Raporu"
                                    : activeTab === "analizler"
                                    ? "Taktik İnceleme"
                                    : "Gündem Özeti"}
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {openCommentsId === post.id && (
                        <div className="mt-3 rounded-lg border border-white/10 bg-black/40 p-3">
                          <div className="mb-2 space-y-2">
                            {(post.commentsList || []).length === 0 ? (
                              <p className="text-[11px] text-gray-500">Henüz yorum yok. İlk yorumu sen yaz!</p>
                            ) : (
                              post.commentsList.map((c: any) => (
                                <div key={c.id} className="rounded bg-white/5 px-2.5 py-1.5 text-xs">
                                  <span className="font-bold text-orange-400">{c.user}: </span>
                                  <span className="text-gray-200">{c.text}</span>
                                </div>
                              ))
                            )}
                          </div>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={commentText}
                              onChange={(e) => setCommentText(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  handleAddComment(post.id);
                                }
                              }}
                              placeholder="Yorumunu yaz ve Enter'a bas..."
                              className="flex-1 rounded-lg border border-white/15 bg-black/60 px-3 py-1.5 text-xs text-white outline-none focus:border-orange-500"
                            />
                            <button
                              onClick={() => handleAddComment(post.id)}
                              className="rounded-lg bg-orange-600 px-3 py-1.5 text-xs font-bold text-white"
                            >
                              Gönder
                            </button>
                          </div>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              </section>
            </>
          )}
        </main>

        <aside className="space-y-4 lg:col-span-3">
          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#161618]">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-orange-500" />
                <h2 className="text-sm font-bold text-white">{currentLeagueObj.name} Puan Durumu</h2>
              </div>
              <span className="text-[11px] font-semibold text-orange-400">{standings.length} Takım</span>
            </div>
            <div className="max-h-[480px] overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-[#161618]">
                  <tr className="border-b border-white/10 text-gray-400">
                    <th className="py-2 pl-4 pr-2">#</th>
                    <th className="py-2">Takım</th>
                    <th className="py-2 text-center">O</th>
                    <th className="py-2 pr-4 text-right">P</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {standings.map((row) => (
                    <tr
                      key={row.team.id}
                      onClick={() => setSelectedTeam(row)}
                      className="cursor-pointer transition hover:bg-white/5"
                    >
                      <td className="py-2 pl-4 pr-2 font-bold text-gray-400">{row.rank}</td>
                      <td className="flex items-center gap-2 py-2 font-semibold text-white">
                        <img src={row.team.logo} alt="" className="h-5 w-5 object-contain" />
                        <span className="truncate">{row.team.name}</span>
                      </td>
                      <td className="py-2 text-center text-gray-300">{row.all?.played}</td>
                      <td className="py-2 pr-4 text-right font-black text-white">{row.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button
              onClick={() => setActiveNav("Puan Durumu")}
              className="flex w-full items-center justify-center gap-1 border-t border-white/10 py-2.5 text-xs font-semibold text-orange-400 hover:bg-white/5"
            >
              Detaylı Puan Tablosu <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#161618]">
            <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
              <Flame className="h-4 w-4 text-orange-500" />
              <h2 className="text-sm font-bold text-white">En Golcü Takımlar</h2>
            </div>
            <ul className="divide-y divide-white/5">
              {topScoringTeams.map((row, idx) => (
                <li
                  key={row.team.id}
                  onClick={() => setSelectedTeam(row)}
                  className="flex cursor-pointer items-center justify-between px-4 py-2.5 text-xs hover:bg-white/5"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-3 font-bold text-gray-400">{idx + 1}</span>
                    <img src={row.team.logo} alt="" className="h-5 w-5 object-contain" />
                    <span className="font-semibold text-white">{row.team.name}</span>
                  </div>
                  <span className="font-black text-orange-400">{row.all?.goalsFor || 0} Gol</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {/* MOBİL ALT NAVİGASYON BARI */}
      <nav className="fixed bottom-0 inset-x-0 z-40 grid grid-cols-5 border-t border-white/15 bg-[#121215]/95 py-1.5 backdrop-blur md:hidden">
        {[
          { name: "Ana Sayfa", icon: HomeIcon, label: "Ana Sayfa" },
          { name: "Taktik Tahtası", icon: ClipboardList, label: "Tahta" },
          { name: "Oyuncular", icon: Users, label: "Oyuncular" },
          { name: "Puan Durumu", icon: Trophy, label: "Puan" },
          { name: canAccessAdminPanel ? "Admin Paneli" : "Taktik Rehberi", icon: canAccessAdminPanel ? Crown : BookOpen, label: canAccessAdminPanel ? "Admin" : "Rehber" },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeNav === tab.name;
          return (
            <button
              key={tab.name}
              onClick={() => setActiveNav(tab.name)}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-bold ${
                isActive ? "text-orange-400" : "text-gray-400"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        users={users}
        onLoginSuccess={handleLoginSuccess}
        onRegisterUser={handleRegisterUser}
      />

      {selectedPlayerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-orange-500/30 bg-[#161618] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 bg-[#1E1E22] px-5 py-3.5">
              <span className="text-xs font-bold text-orange-400">Futbolcu Künyesi</span>
              <button onClick={() => setSelectedPlayerModal(null)} className="rounded-lg p-1 text-gray-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-2 border-orange-500 bg-black/60 text-2xl font-black text-orange-400">
                #{selectedPlayerModal.jersey}
              </div>
              <h3 className="mt-3 text-xl font-black text-white">{selectedPlayerModal.name}</h3>
              <p className="mt-1 text-xs font-bold text-orange-400">{selectedPlayerModal.position}</p>
              <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-black/40 p-4 text-xs">
                <div>
                  <span className="block text-gray-400">Yaş</span>
                  <span className="text-sm font-black text-white">{selectedPlayerModal.age}</span>
                </div>
                <div>
                  <span className="block text-gray-400">Uyruk</span>
                  <span className="text-sm font-black text-white">{selectedPlayerModal.nationality}</span>
                </div>
                <div>
                  <span className="block text-gray-400">Doğum Tarihi</span>
                  <span className="text-sm font-black text-white">{selectedPlayerModal.birthDate}</span>
                </div>
                <div>
                  <span className="block text-gray-400">Boy</span>
                  <span className="text-sm font-black text-white">{selectedPlayerModal.height}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedMatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-orange-500/30 bg-[#161618] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 bg-[#1E1E22] px-5 py-3.5">
              <span className="text-xs font-bold text-orange-400">{selectedMatch.league.name} • Maç Merkezi</span>
              <button onClick={() => setSelectedMatch(null)} className="rounded-lg p-1 text-gray-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5">
              <div className="flex items-center justify-between text-center">
                <div className="flex-1">
                  <img src={selectedMatch.teams?.home.logo} alt="" className="mx-auto h-14 w-14 object-contain" />
                  <p className="mt-2 text-sm font-bold text-white">{selectedMatch.teams?.home.name}</p>
                </div>
                <div className="px-4">
                  <span className="rounded bg-red-600 px-2.5 py-0.5 text-xs font-bold text-white">
                    {selectedMatch.fixture.status?.short}
                  </span>
                  <div className="mt-2 text-3xl font-black text-white">
                    {selectedMatch.goals?.home} - {selectedMatch.goals?.away}
                  </div>
                </div>
                <div className="flex-1">
                  <img src={selectedMatch.teams?.away?.logo} alt="" className="mx-auto h-14 w-14 object-contain" />
                  <p className="mt-2 text-sm font-bold text-white">{selectedMatch.teams?.away?.name}</p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-1.5 rounded-xl bg-black/40 p-1 text-xs font-bold">
                <button
                  onClick={() => setMatchModalTab("ozet")}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition ${
                    matchModalTab === "ozet" ? "bg-[#EA5B0C] text-white" : "text-gray-400 hover:text-white"
                  }`}
                >
                  <Award className="h-3.5 w-3.5" /> Özet ve Goller
                </button>
                <button
                  onClick={() => setMatchModalTab("istatistik")}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition ${
                    matchModalTab === "istatistik" ? "bg-[#EA5B0C] text-white" : "text-gray-400 hover:text-white"
                  }`}
                >
                  <BarChart2 className="h-3.5 w-3.5" /> İstatistikler
                </button>
                <button
                  onClick={() => setMatchModalTab("kadro")}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition ${
                    matchModalTab === "kadro" ? "bg-[#EA5B0C] text-white" : "text-gray-400 hover:text-white"
                  }`}
                >
                  <Shirt className="h-3.5 w-3.5" /> Kadrolar
                </button>
              </div>

              <div className="mt-4 min-h-[160px]">
                {matchDetailLoading ? (
                  <div className="py-10 text-center text-xs text-gray-400">Canlı maç verileri yükleniyor...</div>
                ) : (
                  <>
                    {matchModalTab === "ozet" && (
                      <div className="space-y-3 text-xs">
                        <div className="flex flex-wrap items-center justify-center gap-4 rounded-xl border border-white/10 bg-black/30 p-3 text-gray-300">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-orange-500" />
                            {matchDetail?.venue || selectedMatch.fixture.venue.name}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-orange-500" />
                            {selectedMatch.fixture.date} • {selectedMatch.fixture.time}
                          </span>
                        </div>
                        {(matchDetail?.events || []).length > 0 ? (
                          <div className="space-y-2">
                            {matchDetail.events.map((ev: any, idx: number) => (
                              <div key={idx} className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2">
                                <span className="font-bold text-orange-400">{ev.clock}</span>
                                <span className="text-gray-200">{ev.player || ev.text}</span>
                                <span className="rounded bg-emerald-600/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                                  {ev.isGoal ? "⚽ GOL" : "KART"}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="py-6 text-center text-gray-400">
                            {matchDetail?.note || "Bu karşılaşmada henüz gol veya kart kaydı oluşmadı."}
                          </p>
                        )}
                      </div>
                    )}

                    {matchModalTab === "istatistik" && (
                      <div className="space-y-3 text-xs">
                        {(matchDetail?.stats || []).length > 0 ? (
                          matchDetail.stats.map((st: any) => {
                            const total = st.homeNum + st.awayNum || 1;
                            const homePct = Math.round((st.homeNum / total) * 100);
                            return (
                              <div key={st.key}>
                                <div className="mb-1 flex justify-between font-bold">
                                  <span className="text-orange-400">{st.home}</span>
                                  <span className="text-gray-300">{st.label}</span>
                                  <span className="text-white">{st.away}</span>
                                </div>
                                <div className="flex h-2 overflow-hidden rounded-full bg-zinc-800">
                                  <div style={{ width: `${homePct}%` }} className="bg-orange-500" />
                                </div>
                              </div>
                            );
                          })
                        ) : (
                          <p className="py-8 text-center text-gray-400">
                            {matchDetail?.note || "Maç istatistikleri karşılaşma başladığında otomatik olarak dolacaktır."}
                          </p>
                        )}
                      </div>
                    )}

                    {matchModalTab === "kadro" && (
                      <div>
                        {(matchDetail?.rosters || []).length > 0 ? (
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {matchDetail.rosters.map((teamRoster: any, idx: number) => (
                              <div key={idx} className="rounded-xl border border-white/10 bg-black/30 p-3">
                                <h4 className="mb-2 border-b border-white/10 pb-1.5 text-xs font-black text-orange-400">
                                  {teamRoster.teamName} {teamRoster.formation ? `(${teamRoster.formation})` : ""}
                                </h4>
                                <ul className="space-y-1 text-xs">
                                  {teamRoster.players.map((pl: any, pIdx: number) => (
                                    <li key={pIdx} className="flex items-center justify-between text-gray-200">
                                      <span>
                                        <strong className="mr-1.5 text-gray-500">{pl.jersey}</strong>
                                        {pl.name}
                                      </span>
                                      <span className="text-[10px] text-gray-400">{pl.position}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="py-8 text-center text-xs text-gray-400">
                            Resmi ilk 11 kadroları maç başlangıcından yaklaşık 60 dakika önce burada yayınlanır.
                          </p>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedTeam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-orange-500/30 bg-[#161618] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 bg-[#1E1E22] px-5 py-3.5">
              <span className="text-xs font-bold text-orange-400">Kulüp Sezon Performansı</span>
              <button onClick={() => setSelectedTeam(null)} className="rounded-lg p-1 text-gray-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 text-center">
              <img src={selectedTeam.team?.logo} alt="" className="mx-auto h-20 w-20 object-contain" />
              <h3 className="mt-3 text-xl font-black text-white">
                {selectedTeam.team?.fullName || selectedTeam.team?.name}
              </h3>
              <p className="mt-1 text-xs font-semibold text-orange-400">
                {currentLeagueObj.name} • {selectedTeam.rank}. Sıra ({selectedTeam.points} Puan)
              </p>
              <div className="mt-5 grid grid-cols-4 gap-2 rounded-xl border border-white/10 bg-black/40 p-3 text-xs">
                <div>
                  <span className="block text-gray-400">Oynanan</span>
                  <span className="text-base font-black text-white">{selectedTeam.all?.played}</span>
                </div>
                <div>
                  <span className="block text-gray-400">Galibiyet</span>
                  <span className="text-base font-black text-emerald-400">{selectedTeam.all?.win}</span>
                </div>
                <div>
                  <span className="block text-gray-400">Beraberlik</span>
                  <span className="text-base font-black text-gray-300">{selectedTeam.all?.draw}</span>
                </div>
                <div>
                  <span className="block text-gray-400">Mağlubiyet</span>
                  <span className="text-base font-black text-red-400">{selectedTeam.all?.lose}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}