"use client";

import React, { useState, useRef } from "react";
import { Shield, CircleDot, RotateCcw, Send, Users, Sliders } from "lucide-react";

export interface PlayerNode {
  id: number;
  num: string;
  name: string;
  role: string;
  x: number;
  y: number;
}

export interface TacticBoardData {
  formation: string;
  phase: "toplu" | "topsuz";
  teamColor: string;
  styleTag: string;
  inPossessionPlayers: PlayerNode[];
  outPossessionPlayers: PlayerNode[];
}

const FORMATIONS: Record<string, { toplu: PlayerNode[]; topsuz: PlayerNode[] }> = {
  "4-2-3-1": {
    toplu: [
      { id: 1, num: "1", name: "Kaleci", role: "KL", x: 50, y: 90 },
      { id: 2, num: "2", name: "Sağ Bek", role: "SĞB", x: 86, y: 62 },
      { id: 3, num: "4", name: "Sağ Stoper", role: "STP", x: 65, y: 76 },
      { id: 4, num: "5", name: "Sol Stoper", role: "STP", x: 35, y: 76 },
      { id: 5, num: "3", name: "Sol Bek", role: "SLB", x: 14, y: 62 },
      { id: 6, num: "6", name: "Ön Libero", role: "DOS", x: 60, y: 56 },
      { id: 7, num: "8", name: "Merkez OS", role: "MO", x: 40, y: 52 },
      { id: 8, num: "7", name: "Sağ Kanat", role: "SĞK", x: 84, y: 30 },
      { id: 9, num: "10", name: "On Numara", role: "OOS", x: 50, y: 34 },
      { id: 10, num: "11", name: "Sol Kanat", role: "SLK", x: 16, y: 30 },
      { id: 11, num: "9", name: "Santrafor", role: "SNT", x: 50, y: 15 },
    ],
    topsuz: [
      { id: 1, num: "1", name: "Kaleci", role: "KL", x: 50, y: 92 },
      { id: 2, num: "2", name: "Sağ Bek", role: "SĞB", x: 76, y: 76 },
      { id: 3, num: "4", name: "Sağ Stoper", role: "STP", x: 59, y: 78 },
      { id: 4, num: "5", name: "Sol Stoper", role: "STP", x: 41, y: 78 },
      { id: 5, num: "3", name: "Sol Bek", role: "SLB", x: 24, y: 76 },
      { id: 6, num: "6", name: "Ön Libero", role: "DOS", x: 58, y: 61 },
      { id: 7, num: "8", name: "Merkez OS", role: "MO", x: 42, y: 61 },
      { id: 8, num: "7", name: "Sağ Kanat", role: "SĞK", x: 75, y: 55 },
      { id: 9, num: "10", name: "On Numara", role: "OOS", x: 50, y: 45 },
      { id: 10, num: "11", name: "Sol Kanat", role: "SLK", x: 25, y: 55 },
      { id: 11, num: "9", name: "Santrafor", role: "SNT", x: 50, y: 34 },
    ],
  },
  "4-3-3 (Ofansif)": {
    toplu: [
      { id: 1, num: "1", name: "Kaleci", role: "KL", x: 50, y: 90 },
      { id: 2, num: "2", name: "Sağ Bek", role: "SĞB", x: 85, y: 60 },
      { id: 3, num: "4", name: "Sağ Stoper", role: "STP", x: 64, y: 76 },
      { id: 4, num: "5", name: "Sol Stoper", role: "STP", x: 36, y: 76 },
      { id: 5, num: "3", name: "Sol Bek", role: "SLB", x: 15, y: 60 },
      { id: 6, num: "6", name: "Regista", role: "DOS", x: 50, y: 58 },
      { id: 7, num: "8", name: "Sağ İç", role: "MO", x: 67, y: 42 },
      { id: 8, num: "10", name: "Sol İç", role: "MO", x: 33, y: 42 },
      { id: 9, num: "7", name: "Sağ Açık", role: "SĞK", x: 85, y: 22 },
      { id: 10, num: "9", name: "Santrafor", role: "SNT", x: 50, y: 14 },
      { id: 11, num: "11", name: "Sol Açık", role: "SLK", x: 15, y: 22 },
    ],
    topsuz: [
      { id: 1, num: "1", name: "Kaleci", role: "KL", x: 50, y: 92 },
      { id: 2, num: "2", name: "Sağ Bek", role: "SĞB", x: 76, y: 76 },
      { id: 3, num: "4", name: "Sağ Stoper", role: "STP", x: 59, y: 78 },
      { id: 4, num: "5", name: "Sol Stoper", role: "STP", x: 41, y: 78 },
      { id: 5, num: "3", name: "Sol Bek", role: "SLB", x: 24, y: 76 },
      { id: 6, num: "6", name: "Regista", role: "DOS", x: 50, y: 62 },
      { id: 7, num: "8", name: "Sağ İç", role: "MO", x: 65, y: 56 },
      { id: 8, num: "10", name: "Sol İç", role: "MO", x: 35, y: 56 },
      { id: 9, num: "7", name: "Sağ Açık", role: "SĞK", x: 74, y: 42 },
      { id: 10, num: "9", name: "Santrafor", role: "SNT", x: 50, y: 34 },
      { id: 11, num: "11", name: "Sol Açık", role: "SLK", x: 26, y: 42 },
    ],
  },
  "3-4-2-1": {
    toplu: [
      { id: 1, num: "1", name: "Kaleci", role: "KL", x: 50, y: 90 },
      { id: 2, num: "4", name: "Sağ Stoper", role: "STP", x: 72, y: 74 },
      { id: 3, num: "5", name: "Merkez Stoper", role: "STP", x: 50, y: 77 },
      { id: 4, num: "3", name: "Sol Stoper", role: "STP", x: 28, y: 74 },
      { id: 5, num: "2", name: "Sağ Kanat Bek", role: "SĞKB", x: 89, y: 45 },
      { id: 6, num: "6", name: "Merkez OS", role: "MO", x: 61, y: 55 },
      { id: 7, num: "8", name: "Merkez OS", role: "MO", x: 39, y: 55 },
      { id: 8, num: "11", name: "Sol Kanat Bek", role: "SLKB", x: 11, y: 45 },
      { id: 9, num: "10", name: "Sağ Yarı Alan", role: "OOS", x: 66, y: 30 },
      { id: 10, num: "7", name: "Sol Yarı Alan", role: "OOS", x: 34, y: 30 },
      { id: 11, num: "9", name: "Santrafor", role: "SNT", x: 50, y: 15 },
    ],
    topsuz: [
      { id: 1, num: "1", name: "Kaleci", role: "KL", x: 50, y: 92 },
      { id: 2, num: "2", name: "Sağ Kanat Bek", role: "SĞKB", x: 82, y: 75 },
      { id: 3, num: "4", name: "Sağ Stoper", role: "STP", x: 66, y: 77 },
      { id: 4, num: "5", name: "Merkez Stoper", role: "STP", x: 50, y: 78 },
      { id: 5, num: "3", name: "Sol Stoper", role: "STP", x: 34, y: 77 },
      { id: 6, num: "11", name: "Sol Kanat Bek", role: "SLKB", x: 18, y: 75 },
      { id: 7, num: "6", name: "Merkez OS", role: "MO", x: 59, y: 58 },
      { id: 8, num: "8", name: "Merkez OS", role: "MO", x: 41, y: 58 },
      { id: 9, num: "10", name: "Sağ Yarı Alan", role: "OOS", x: 68, y: 45 },
      { id: 10, num: "7", name: "Sol Yarı Alan", role: "OOS", x: 32, y: 45 },
      { id: 11, num: "9", name: "Santrafor", role: "SNT", x: 50, y: 33 },
    ],
  },
  "3-5-2": {
    toplu: [
      { id: 1, num: "1", name: "Kaleci", role: "KL", x: 50, y: 90 },
      { id: 2, num: "4", name: "Sağ Stoper", role: "STP", x: 72, y: 74 },
      { id: 3, num: "5", name: "Merkez Stoper", role: "STP", x: 50, y: 77 },
      { id: 4, num: "3", name: "Sol Stoper", role: "STP", x: 28, y: 74 },
      { id: 5, num: "2", name: "Sağ Kanat Bek", role: "SĞKB", x: 89, y: 44 },
      { id: 6, num: "6", name: "Ön Libero", role: "DOS", x: 50, y: 58 },
      { id: 7, num: "8", name: "Sağ İç", role: "MO", x: 68, y: 42 },
      { id: 8, num: "10", name: "Sol İç", role: "MO", x: 32, y: 42 },
      { id: 9, num: "11", name: "Sol Kanat Bek", role: "SLKB", x: 11, y: 44 },
      { id: 10, num: "9", name: "Sağ Forvet", role: "SNT", x: 60, y: 18 },
      { id: 11, num: "7", name: "Sol Forvet", role: "SNT", x: 40, y: 18 },
    ],
    topsuz: [
      { id: 1, num: "1", name: "Kaleci", role: "KL", x: 50, y: 92 },
      { id: 2, num: "2", name: "Sağ Kanat Bek", role: "SĞKB", x: 82, y: 75 },
      { id: 3, num: "4", name: "Sağ Stoper", role: "STP", x: 66, y: 77 },
      { id: 4, num: "5", name: "Merkez Stoper", role: "STP", x: 50, y: 78 },
      { id: 5, num: "3", name: "Sol Stoper", role: "STP", x: 34, y: 77 },
      { id: 6, num: "11", name: "Sol Kanat Bek", role: "SLKB", x: 18, y: 75 },
      { id: 7, num: "6", name: "Ön Libero", role: "DOS", x: 50, y: 60 },
      { id: 8, num: "8", name: "Sağ İç", role: "MO", x: 68, y: 54 },
      { id: 9, num: "10", name: "Sol İç", role: "MO", x: 32, y: 54 },
      { id: 10, num: "9", name: "Sağ Forvet", role: "SNT", x: 58, y: 36 },
      { id: 11, num: "7", name: "Sol Forvet", role: "SNT", x: 42, y: 36 },
    ],
  },
  "4-4-2 (Klasik)": {
    toplu: [
      { id: 1, num: "1", name: "Kaleci", role: "KL", x: 50, y: 90 },
      { id: 2, num: "2", name: "Sağ Bek", role: "SĞB", x: 84, y: 62 },
      { id: 3, num: "4", name: "Sağ Stoper", role: "STP", x: 64, y: 76 },
      { id: 4, num: "5", name: "Sol Stoper", role: "STP", x: 36, y: 76 },
      { id: 5, num: "3", name: "Sol Bek", role: "SLB", x: 16, y: 62 },
      { id: 6, num: "7", name: "Sağ Orta Saha", role: "SĞO", x: 84, y: 38 },
      { id: 7, num: "6", name: "Merkez OS", role: "MO", x: 60, y: 52 },
      { id: 8, num: "8", name: "Merkez OS", role: "MO", x: 40, y: 52 },
      { id: 9, num: "11", name: "Sol Orta Saha", role: "SLO", x: 16, y: 38 },
      { id: 10, num: "9", name: "Sağ Santrafor", role: "SNT", x: 60, y: 17 },
      { id: 11, num: "10", name: "Sol Santrafor", role: "SNT", x: 40, y: 17 },
    ],
    topsuz: [
      { id: 1, num: "1", name: "Kaleci", role: "KL", x: 50, y: 92 },
      { id: 2, num: "2", name: "Sağ Bek", role: "SĞB", x: 76, y: 76 },
      { id: 3, num: "4", name: "Sağ Stoper", role: "STP", x: 59, y: 78 },
      { id: 4, num: "5", name: "Sol Stoper", role: "STP", x: 41, y: 78 },
      { id: 5, num: "3", name: "Sol Bek", role: "SLB", x: 24, y: 76 },
      { id: 6, num: "7", name: "Sağ Orta Saha", role: "SĞO", x: 76, y: 57 },
      { id: 7, num: "6", name: "Merkez OS", role: "MO", x: 58, y: 59 },
      { id: 8, num: "8", name: "Merkez OS", role: "MO", x: 42, y: 59 },
      { id: 9, num: "11", name: "Sol Orta Saha", role: "SLO", x: 24, y: 57 },
      { id: 10, num: "9", name: "Sağ Santrafor", role: "SNT", x: 58, y: 37 },
      { id: 11, num: "10", name: "Sol Santrafor", role: "SNT", x: 42, y: 37 },
    ],
  },
  "4-4-2 (Elmas)": {
    toplu: [
      { id: 1, num: "1", name: "Kaleci", role: "KL", x: 50, y: 90 },
      { id: 2, num: "2", name: "Sağ Bek", role: "SĞB", x: 86, y: 52 },
      { id: 3, num: "4", name: "Sağ Stoper", role: "STP", x: 64, y: 76 },
      { id: 4, num: "5", name: "Sol Stoper", role: "STP", x: 36, y: 76 },
      { id: 5, num: "3", name: "Sol Bek", role: "SLB", x: 14, y: 52 },
      { id: 6, num: "6", name: "Ön Libero", role: "DOS", x: 50, y: 62 },
      { id: 7, num: "8", name: "Sağ İç", role: "MO", x: 67, y: 46 },
      { id: 8, num: "7", name: "Sol İç", role: "MO", x: 33, y: 46 },
      { id: 9, num: "10", name: "On Numara", role: "OOS", x: 50, y: 32 },
      { id: 10, num: "9", name: "Sağ Forvet", role: "SNT", x: 60, y: 16 },
      { id: 11, num: "11", name: "Sol Forvet", role: "SNT", x: 40, y: 16 },
    ],
    topsuz: [
      { id: 1, num: "1", name: "Kaleci", role: "KL", x: 50, y: 92 },
      { id: 2, num: "2", name: "Sağ Bek", role: "SĞB", x: 76, y: 76 },
      { id: 3, num: "4", name: "Sağ Stoper", role: "STP", x: 59, y: 78 },
      { id: 4, num: "5", name: "Sol Stoper", role: "STP", x: 41, y: 78 },
      { id: 5, num: "3", name: "Sol Bek", role: "SLB", x: 24, y: 76 },
      { id: 6, num: "6", name: "Ön Libero", role: "DOS", x: 50, y: 64 },
      { id: 7, num: "8", name: "Sağ İç", role: "MO", x: 66, y: 54 },
      { id: 8, num: "7", name: "Sol İç", role: "MO", x: 34, y: 54 },
      { id: 9, num: "10", name: "On Numara", role: "OOS", x: 50, y: 44 },
      { id: 10, num: "9", name: "Sağ Forvet", role: "SNT", x: 58, y: 32 },
      { id: 11, num: "11", name: "Sol Forvet", role: "SNT", x: 42, y: 32 },
    ],
  },
  "4-1-4-1": {
    toplu: [
      { id: 1, num: "1", name: "Kaleci", role: "KL", x: 50, y: 90 },
      { id: 2, num: "2", name: "Sağ Bek", role: "SĞB", x: 84, y: 60 },
      { id: 3, num: "4", name: "Sağ Stoper", role: "STP", x: 64, y: 76 },
      { id: 4, num: "5", name: "Sol Stoper", role: "STP", x: 36, y: 76 },
      { id: 5, num: "3", name: "Sol Bek", role: "SLB", x: 16, y: 60 },
      { id: 6, num: "6", name: "Tek Pivot", role: "DOS", x: 50, y: 60 },
      { id: 7, num: "7", name: "Sağ Kanat", role: "SĞK", x: 84, y: 32 },
      { id: 8, num: "8", name: "Sağ Merkez", role: "MO", x: 62, y: 40 },
      { id: 9, num: "10", name: "Sol Merkez", role: "MO", x: 38, y: 40 },
      { id: 10, num: "11", name: "Sol Kanat", role: "SLK", x: 16, y: 32 },
      { id: 11, num: "9", name: "Santrafor", role: "SNT", x: 50, y: 15 },
    ],
    topsuz: [
      { id: 1, num: "1", name: "Kaleci", role: "KL", x: 50, y: 92 },
      { id: 2, num: "2", name: "Sağ Bek", role: "SĞB", x: 76, y: 76 },
      { id: 3, num: "4", name: "Sağ Stoper", role: "STP", x: 59, y: 78 },
      { id: 4, num: "5", name: "Sol Stoper", role: "STP", x: 41, y: 78 },
      { id: 5, num: "3", name: "Sol Bek", role: "SLB", x: 24, y: 76 },
      { id: 6, num: "6", name: "Tek Pivot", role: "DOS", x: 50, y: 64 },
      { id: 7, num: "7", name: "Sağ Kanat", role: "SĞK", x: 77, y: 52 },
      { id: 8, num: "8", name: "Sağ Merkez", role: "MO", x: 60, y: 53 },
      { id: 9, num: "10", name: "Sol Merkez", role: "MO", x: 40, y: 53 },
      { id: 10, num: "11", name: "Sol Kanat", role: "SLK", x: 23, y: 52 },
      { id: 11, num: "9", name: "Santrafor", role: "SNT", x: 50, y: 35 },
    ],
  },
  "5-3-2": {
    toplu: [
      { id: 1, num: "1", name: "Kaleci", role: "KL", x: 50, y: 90 },
      { id: 2, num: "2", name: "Sağ Kanat Bek", role: "SĞKB", x: 87, y: 52 },
      { id: 3, num: "4", name: "Sağ Stoper", role: "STP", x: 70, y: 74 },
      { id: 4, num: "5", name: "Merkez Stoper", role: "STP", x: 50, y: 77 },
      { id: 5, num: "3", name: "Sol Stoper", role: "STP", x: 30, y: 74 },
      { id: 6, num: "11", name: "Sol Kanat Bek", role: "SLKB", x: 13, y: 52 },
      { id: 7, num: "6", name: "Ön Libero", role: "DOS", x: 50, y: 58 },
      { id: 8, num: "8", name: "Sağ İç", role: "MO", x: 66, y: 44 },
      { id: 9, num: "10", name: "Sol İç", role: "MO", x: 34, y: 44 },
      { id: 10, num: "9", name: "Sağ Forvet", role: "SNT", x: 59, y: 18 },
      { id: 11, num: "7", name: "Sol Forvet", role: "SNT", x: 41, y: 18 },
    ],
    topsuz: [
      { id: 1, num: "1", name: "Kaleci", role: "KL", x: 50, y: 92 },
      { id: 2, num: "2", name: "Sağ Kanat Bek", role: "SĞKB", x: 83, y: 77 },
      { id: 3, num: "4", name: "Sağ Stoper", role: "STP", x: 67, y: 79 },
      { id: 4, num: "5", name: "Merkez Stoper", role: "STP", x: 50, y: 80 },
      { id: 5, num: "3", name: "Sol Stoper", role: "STP", x: 33, y: 79 },
      { id: 6, num: "11", name: "Sol Kanat Bek", role: "SLKB", x: 17, y: 77 },
      { id: 7, num: "6", name: "Ön Libero", role: "DOS", x: 50, y: 63 },
      { id: 8, num: "8", name: "Sağ İç", role: "MO", x: 66, y: 60 },
      { id: 9, num: "10", name: "Sol İç", role: "MO", x: 34, y: 60 },
      { id: 10, num: "9", name: "Sağ Forvet", role: "SNT", x: 58, y: 42 },
      { id: 11, num: "7", name: "Sol Forvet", role: "SNT", x: 42, y: 42 },
    ],
  },
};

const TOPLU_DIRECTIVES = [
  "Geriden Kısa Pasla Oyun Kurma",
  "Kanat Beklerle Genişlik ve Yarı Alan Koşuları",
  "Merkezde Pas Üçgenleri ve Üçüncü Adam Koşusu",
  "Direkt Uzun Top ve İkinci Top Hakimiyeti",
  "Hızlı Geçiş Hücumu (Kontra Atak)",
];

const TOPSUZ_DIRECTIVES = [
  "Ön Alan Şok Presi (Gegenpressing)",
  "Orta Blokta Kompakt Alan Savunması",
  "Alçak Blok (5li Hat) ve Geçiş Bekleme",
  "Pas Kanallarını Kapatma ve Adam Adama Baskı",
  "Kenarlara Yönlendirme ve Tuzak Pres",
];

const TEAM_COLORS = [
  { name: "Turuncu-Siyah", bg: "bg-[#EA5B0C]", text: "text-white", border: "border-black" },
  { name: "Sarı-Lacivert", bg: "bg-yellow-400", text: "text-blue-950", border: "border-blue-900" },
  { name: "Sarı-Kırmızı", bg: "bg-red-600", text: "text-yellow-300", border: "border-yellow-400" },
  { name: "Siyah-Beyaz", bg: "bg-white", text: "text-black", border: "border-zinc-900" },
  { name: "Bordo-Mavi", bg: "bg-sky-400", text: "text-rose-950", border: "border-rose-900" },
];

export function PitchMiniPreview({ board }: { board: TacticBoardData }) {
  const [viewPhase, setViewPhase] = useState<"toplu" | "topsuz">(board.phase || "toplu");
  const list = viewPhase === "toplu" ? board.inPossessionPlayers : board.outPossessionPlayers;
  const colorObj = TEAM_COLORS.find((c) => c.name === board.teamColor) || TEAM_COLORS[0];

  return (
    <div className="mt-3 rounded-xl border border-emerald-500/30 bg-[#0d1f14] p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="rounded bg-orange-600 px-2 py-0.5 font-black text-white">{board.formation}</span>
          <span className="font-semibold text-emerald-300">{board.styleTag}</span>
        </div>
        <div className="flex gap-1 rounded-lg bg-black/50 p-0.5 text-[11px]">
          <button
            type="button"
            onClick={() => setViewPhase("toplu")}
            className={`rounded px-2 py-0.5 font-bold ${viewPhase === "toplu" ? "bg-emerald-600 text-white" : "text-gray-400"}`}
          >
            Toplu Oyun
          </button>
          <button
            type="button"
            onClick={() => setViewPhase("topsuz")}
            className={`rounded px-2 py-0.5 font-bold ${viewPhase === "topsuz" ? "bg-red-600 text-white" : "text-gray-400"}`}
          >
            Topsuz Oyun
          </button>
        </div>
      </div>

      <div className="relative mx-auto h-64 w-full max-w-md overflow-hidden rounded-lg border-2 border-white/30 bg-gradient-to-b from-emerald-800 via-emerald-700 to-emerald-800">
        <div className="absolute inset-x-0 top-1/2 h-px bg-white/30" />
        <div className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/30" />
        <div className="absolute left-1/2 top-0 h-10 w-32 -translate-x-1/2 border-b border-x border-white/30" />
        <div className="absolute bottom-0 left-1/2 h-10 w-32 -translate-x-1/2 border-t border-x border-white/30" />

        {list.map((p) => (
          <div
            key={p.id}
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 text-center transition-all duration-300"
          >
            <div className={`mx-auto flex h-6 w-6 items-center justify-center rounded-full border-2 text-[10px] font-black shadow ${colorObj.bg} ${colorObj.text} ${colorObj.border}`}>
              {p.num}
            </div>
            <span className="mt-0.5 block whitespace-nowrap rounded bg-black/75 px-1 text-[9px] font-bold text-white">
              {p.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TaktikTahtasi({
  onPublishTactic,
}: {
  onPublishTactic: (title: string, summary: string, board: TacticBoardData) => void;
}) {
  const [formation, setFormation] = useState("4-2-3-1");
  const [phase, setPhase] = useState<"toplu" | "topsuz">("toplu");
  const [teamColor, setTeamColor] = useState("Turuncu-Siyah");
  const [topluStyle, setTopluStyle] = useState(TOPLU_DIRECTIVES[0]);
  const [topsuzStyle, setTopsuzStyle] = useState(TOPSUZ_DIRECTIVES[0]);
  const [inPlayers, setInPlayers] = useState<PlayerNode[]>(FORMATIONS["4-2-3-1"].toplu);
  const [outPlayers, setOutPlayers] = useState<PlayerNode[]>(FORMATIONS["4-2-3-1"].topsuz);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [analysisTitle, setAnalysisTitle] = useState("");
  const [savedTacticsList, setSavedTacticsList] = useState<any[]>([]);
  const [selectedSavedId, setSelectedSavedId] = useState<string>("");

  React.useEffect(() => {
    let active = true;
    fetch("/api/community?kind=tactics", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active || !Array.isArray(d?.tactics)) return;
        setSavedTacticsList(d.tactics);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleLoadSavedTactic = (tacticId: string) => {
    setSelectedSavedId(tacticId);
    const found = savedTacticsList.find((t) => String(t.id) === tacticId);
    const b = found?.board_state;
    if (!b || typeof b !== "object") return;
    if (b.formation && FORMATIONS[b.formation]) setFormation(b.formation);
    if (b.phase === "toplu" || b.phase === "topsuz") setPhase(b.phase);
    if (b.teamColor) setTeamColor(b.teamColor);
    if (Array.isArray(b.inPossessionPlayers) && b.inPossessionPlayers.length > 0) {
      setInPlayers(b.inPossessionPlayers);
    }
    if (Array.isArray(b.outPossessionPlayers) && b.outPossessionPlayers.length > 0) {
      setOutPlayers(b.outPossessionPlayers);
    }
    if (found?.name) setAnalysisTitle(String(found.name));
  };

  const [analysisNotes, setAnalysisNotes] = useState("");
  const pitchRef = useRef<HTMLDivElement | null>(null);

  const activePlayers = phase === "toplu" ? inPlayers : outPlayers;
  const setActivePlayers = phase === "toplu" ? setInPlayers : setOutPlayers;
  const colorObj = TEAM_COLORS.find((c) => c.name === teamColor) || TEAM_COLORS[0];

  const handleFormationChange = (newForm: string) => {
    setFormation(newForm);
    setInPlayers(FORMATIONS[newForm].toplu.map((p) => ({ ...p })));
    setOutPlayers(FORMATIONS[newForm].topsuz.map((p) => ({ ...p })));
    setSelectedId(null);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (draggingId === null || !pitchRef.current) return;
    const rect = pitchRef.current.getBoundingClientRect();
    const x = Math.max(6, Math.min(94, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(6, Math.min(94, ((e.clientY - rect.top) / rect.height) * 100));
    setActivePlayers((prev) =>
      prev.map((p) => (p.id === draggingId ? { ...p, x: Math.round(x), y: Math.round(y) } : p))
    );
  };

  const selectedPlayer = activePlayers.find((p) => p.id === selectedId);

  const updateSelectedPlayer = (field: "name" | "num", value: string) => {
    if (!selectedPlayer) return;
    setInPlayers((prev) => prev.map((p) => (p.id === selectedPlayer.id ? { ...p, [field]: value } : p)));
    setOutPlayers((prev) => prev.map((p) => (p.id === selectedPlayer.id ? { ...p, [field]: value } : p)));
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    const finalTitle =
      analysisTitle.trim() || `${formation} Dizilişi: Toplu ve Topsuz Oyun Taktik Analizi`;
    const finalSummary =
      analysisNotes.trim() ||
      `Toplu Oyunda: ${topluStyle}. Topsuz Oyunda: ${topsuzStyle}. Saha içi yerleşim ve geçiş planı detayları aşağıdadır.`;

    onPublishTactic(finalTitle, finalSummary, {
      formation,
      phase,
      teamColor,
      styleTag: `Toplu: ${topluStyle} / Topsuz: ${topsuzStyle}`,
      inPossessionPlayers: inPlayers,
      outPossessionPlayers: outPlayers,
    });
    setAnalysisTitle("");
    setAnalysisNotes("");
  };

  return (
    <div className="space-y-4 rounded-xl border border-white/10 bg-[#161618] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <h1 className="text-base font-black text-orange-400 sm:text-lg">
            İnteraktif Taktik Tahtası (Toplu ve Topsuz Oyun)
          </h1>
          <p className="text-xs text-gray-400">
            Dizilişi seç, oyuncuları sahada sürükle, isimlerini düzenle ve doğrudan analize dönüştür.
          </p>
        </div>
        <button
          type="button"
          onClick={() => handleFormationChange(formation)}
          className="flex items-center gap-1 rounded-lg border border-white/15 bg-black/40 px-3 py-1.5 text-xs font-bold text-gray-300 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Sıfırla
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <div>
          <label className="mb-1 block text-[11px] font-bold text-gray-400">1. Diziliş Seç</label>
          <select
            value={formation}
            onChange={(e) => handleFormationChange(e.target.value)}
            className="w-full rounded-lg border border-white/15 bg-black/60 px-3 py-2 text-xs font-bold text-white outline-none focus:border-orange-500"
          >
            {Object.keys(FORMATIONS).map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
          {savedTacticsList.length > 0 && (
            <select
              value={selectedSavedId}
              onChange={(e) => handleLoadSavedTactic(e.target.value)}
              className="rounded-lg border border-emerald-500/40 bg-[#18181B] px-2.5 py-1.5 text-xs font-bold text-emerald-300"
            >
              <option value="">Kay?tl? Taktik Y?kle ({savedTacticsList.length})</option>
              {savedTacticsList.map((t) => (
                <option key={String(t.id)} value={String(t.id)}>
                  {t.name} ({t.formation || "4-2-3-1"})
                </option>
              ))}
            </select>
          )}
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-bold text-gray-400">2. Oyun Fazı (Yerleşim Modu)</label>
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-black/50 p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setPhase("toplu")}
              className={`flex items-center justify-center gap-1 rounded-md py-1.5 transition ${
                phase === "toplu" ? "bg-emerald-600 text-white" : "text-gray-400 hover:text-white"
              }`}
            >
              <CircleDot className="h-3.5 w-3.5" /> Toplu Oyun
            </button>
            <button
              type="button"
              onClick={() => setPhase("topsuz")}
              className={`flex items-center justify-center gap-1 rounded-md py-1.5 transition ${
                phase === "topsuz" ? "bg-red-600 text-white" : "text-gray-400 hover:text-white"
              }`}
            >
              <Shield className="h-3.5 w-3.5" /> Topsuz Oyun
            </button>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-bold text-gray-400">3. Forma Rengi</label>
          <select
            value={teamColor}
            onChange={(e) => setTeamColor(e.target.value)}
            className="w-full rounded-lg border border-white/15 bg-black/60 px-3 py-2 text-xs font-bold text-white outline-none focus:border-orange-500"
          >
            {TEAM_COLORS.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3">
          <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-emerald-400">
            <Sliders className="h-3.5 w-3.5" /> Toplu Oyunda Taktik Plan
          </label>
          <select
            value={topluStyle}
            onChange={(e) => setTopluStyle(e.target.value)}
            className="w-full rounded-lg border border-white/10 bg-black/60 px-2.5 py-1.5 text-xs text-white outline-none"
          >
            {TOPLU_DIRECTIVES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-xl border border-red-500/30 bg-red-950/20 p-3">
          <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-red-400">
            <Shield className="h-3.5 w-3.5" /> Topsuz Oyunda Taktik Plan
          </label>
          <select
            value={topsuzStyle}
            onChange={(e) => setTopsuzStyle(e.target.value)}
            className="w-full rounded-lg border border-white/10 bg-black/60 px-2.5 py-1.5 text-xs text-white outline-none"
          >
            {TOPSUZ_DIRECTIVES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div
            ref={pitchRef}
            onPointerMove={handlePointerMove}
            onPointerUp={() => setDraggingId(null)}
            onPointerLeave={() => setDraggingId(null)}
            className="relative mx-auto h-[440px] w-full select-none overflow-hidden rounded-2xl border-2 border-white/30 bg-gradient-to-b from-[#166534] via-[#15803d] to-[#166534] shadow-2xl touch-none"
          >
            <div className="pointer-events-none absolute inset-3 border-2 border-white/40" />
            <div className="pointer-events-none absolute inset-x-3 top-1/2 h-0.5 bg-white/40" />
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/40" />
            <div className="pointer-events-none absolute left-1/2 top-3 h-16 w-48 -translate-x-1/2 border-b-2 border-x-2 border-white/40" />
            <div className="pointer-events-none absolute bottom-3 left-1/2 h-16 w-48 -translate-x-1/2 border-t-2 border-x-2 border-white/40" />

            <div className="pointer-events-none absolute left-5 top-5 rounded bg-black/65 px-2.5 py-1 text-[11px] font-black text-white">
              {formation} • {phase === "toplu" ? "⚽ TOPLU OYUN YERLEŞİMİ" : "🛡️ TOPSUZ OYUN BLOĞU"}
            </div>

            {activePlayers.map((player) => {
              const isSelected = selectedId === player.id;
              return (
                <div
                  key={player.id}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setSelectedId(player.id);
                    setDraggingId(player.id);
                  }}
                  style={{ left: `${player.x}%`, top: `${player.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing"
                >
                  <div
                    className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs font-black shadow-lg transition-transform ${
                      colorObj.bg
                    } ${colorObj.text} ${colorObj.border} ${
                      isSelected ? "scale-125 ring-4 ring-white" : "hover:scale-110"
                    }`}
                  >
                    {player.num}
                  </div>
                  <div className="mt-1 rounded bg-black/80 px-1.5 py-0.5 text-center text-[10px] font-bold text-white shadow">
                    {player.name}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col justify-between space-y-4 rounded-xl border border-white/10 bg-[#1E1E22] p-4 lg:col-span-4">
          <div>
            <h3 className="mb-2 flex items-center gap-1.5 text-xs font-black uppercase text-orange-400">
              <Users className="h-4 w-4" /> Oyuncu İsmi ve Numara Düzenle
            </h3>
            {selectedPlayer ? (
              <div className="space-y-2 rounded-lg border border-white/10 bg-black/40 p-3 text-xs">
                <p className="text-[11px] text-gray-400">
                  Seçili Mevki: <strong className="text-white">{selectedPlayer.role}</strong>
                </p>
                <div>
                  <label className="mb-1 block text-[11px] text-gray-400">Forma Numarası</label>
                  <input
                    type="text"
                    maxLength={2}
                    value={selectedPlayer.num}
                    onChange={(e) => updateSelectedPlayer("num", e.target.value)}
                    className="w-full rounded border border-white/15 bg-black/60 px-2.5 py-1.5 text-xs font-bold text-white outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-gray-400">Oyuncu Adı</label>
                  <input
                    type="text"
                    value={selectedPlayer.name}
                    onChange={(e) => updateSelectedPlayer("name", e.target.value)}
                    className="w-full rounded border border-white/15 bg-black/60 px-2.5 py-1.5 text-xs font-bold text-white outline-none focus:border-orange-500"
                  />
                </div>
              </div>
            ) : (
              <p className="rounded-lg border border-dashed border-white/15 bg-black/30 p-3 text-xs text-gray-400">
                İsmini veya numarasını değiştirmek için sahadaki herhangi bir oyuncunun üzerine tıkla; yerini değiştirmek için sürükle.
              </p>
            )}
          </div>

          <form onSubmit={handlePublish} className="space-y-2.5 border-t border-white/10 pt-3">
            <h4 className="text-xs font-black text-white">Bu Taktiği Analiz Olarak Yayınla</h4>
            <input
              type="text"
              value={analysisTitle}
              onChange={(e) => setAnalysisTitle(e.target.value)}
              placeholder="Analiz başlığı (Örn: Derbi İçin 4-2-3-1 Pres Planı)"
              className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white outline-none focus:border-orange-500"
            />
            <textarea
              rows={3}
              value={analysisNotes}
              onChange={(e) => setAnalysisNotes(e.target.value)}
              placeholder="Toplu ve topsuz oyundaki geçiş detaylarını yaz..."
              className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white outline-none focus:border-orange-500"
            />
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#EA5B0C] py-2.5 text-xs font-bold text-white hover:bg-orange-600"
            >
              <Send className="h-3.5 w-3.5" /> Taktik Tahtasını Yayınla
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}