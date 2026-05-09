"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
} from "chart.js";
import { Doughnut, Bar, Pie, Line } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement);

interface Signup {
  id: string;
  created_at: string;
  name: string;
  email: string;
  department: string;
  position: string;
  ai_experience: string;
  learning_goal: string;
  dietary_restrictions: string | null;
}

const DEPARTMENTS = ["프로덕트", "마케팅", "세일즈", "컨설팅", "개발", "디자인", "경영지원", "기타"];
const AI_EXPERIENCES = ["처음이에요", "ChatGPT 정도 써봤어요", "Claude도 써봤어요", "Claude Code까지 써봤어요"];
const LEARNING_GOALS = ["업무 자동화", "데이터 분석", "웹서비스 만들기", "AI 도구 전반", "기타"];

const COLORS = ["#f97316", "#22c55e", "#a855f7", "#14b8a6", "#f43f5e", "#eab308", "#6b7280", "#0ea5e9"];

const tooltipStyle = {
  backgroundColor: "rgba(10,10,10,0.92)",
  titleColor: "#fff",
  bodyColor: "#a3a3a3",
  borderColor: "rgba(255,255,255,0.1)",
  borderWidth: 1,
  padding: 10,
};

const legendStyle = {
  labels: { color: "#a3a3a3", boxWidth: 12, padding: 12, font: { size: 11 } },
};

const scaleX = {
  grid: { color: "rgba(255,255,255,0.07)" },
  ticks: { color: "#737373", font: { size: 11 } },
  border: { color: "transparent" },
};

const scaleY = {
  grid: { color: "rgba(255,255,255,0.07)" },
  ticks: { color: "#737373", font: { size: 11 } },
  border: { color: "transparent" },
};

function countByCategory(signups: Signup[], field: keyof Signup, categories: string[]): number[] {
  const known = new Set(categories);
  const hasOther = categories.includes("기타");
  const counts: Record<string, number> = {};
  categories.forEach((c) => (counts[c] = 0));
  signups.forEach((s) => {
    const val = s[field] as string;
    if (known.has(val)) counts[val]++;
    else if (hasOther) counts["기타"]++;
  });
  return categories.map((c) => counts[c]);
}

function mostCommon(counts: number[], categories: string[]): string {
  if (counts.every((c) => c === 0)) return "-";
  return categories[counts.indexOf(Math.max(...counts))];
}

function getSeoulDateKey(dateStr: string): string {
  const s = new Date(dateStr).toLocaleString("en-US", { timeZone: "Asia/Seoul" });
  const d = new Date(s);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function todaySeoulKey(): string {
  const s = new Date().toLocaleString("en-US", { timeZone: "Asia/Seoul" });
  const d = new Date(s);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function getLast7DayKeys(): string[] {
  return Array.from({ length: 7 }, (_, i) => {
    const now = new Date();
    now.setDate(now.getDate() - (6 - i));
    const s = now.toLocaleString("en-US", { timeZone: "Asia/Seoul" });
    const d = new Date(s);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  });
}

function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function EmptyChart() {
  return (
    <div className="flex items-center justify-center h-48">
      <p className="text-sm text-neutral-600">데이터 없음</p>
    </div>
  );
}

export default function Dashboard() {
  const [signups, setSignups] = useState<Signup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetch() {
      if (!supabase) {
        setError("Supabase 연결이 설정되지 않았습니다.");
        setLoading(false);
        return;
      }
      const { data, error: dbErr } = await supabase
        .from("signups")
        .select("*")
        .order("created_at", { ascending: false });

      if (dbErr) setError("데이터를 불러오지 못했습니다.");
      else setSignups(data || []);
      setLoading(false);
    }
    fetch();
  }, []);

  // 집계
  const deptCounts = countByCategory(signups, "department", DEPARTMENTS);
  const aiCounts = countByCategory(signups, "ai_experience", AI_EXPERIENCES);
  const goalCounts = countByCategory(signups, "learning_goal", LEARNING_GOALS);

  const todayKey = todaySeoulKey();
  const todayCount = signups.filter((s) => getSeoulDateKey(s.created_at) === todayKey).length;

  const last7Keys = getLast7DayKeys();
  const last7Labels = last7Keys.map((k) => k.slice(5).replace("-", "/"));
  const last7Counts = last7Keys.map((k) => signups.filter((s) => getSeoulDateKey(s.created_at) === k).length);

  const hasData = signups.length > 0;

  // 요약 카드 값
  const summaryItems = [
    { label: "총 신청 인원", value: `${signups.length}명` },
    { label: "오늘 신청", value: `${todayCount}명` },
    { label: "가장 많은 팀", value: mostCommon(deptCounts, DEPARTMENTS) },
    { label: "가장 많은 AI 경험", value: mostCommon(aiCounts, AI_EXPERIENCES) },
  ];

  // 차트 데이터
  const doughnutData = {
    labels: DEPARTMENTS,
    datasets: [{ data: deptCounts, backgroundColor: COLORS, borderWidth: 0 }],
  };

  const barData = {
    labels: AI_EXPERIENCES,
    datasets: [{ data: aiCounts, backgroundColor: "#f97316", borderRadius: 4, barThickness: 18 }],
  };

  const pieData = {
    labels: LEARNING_GOALS,
    datasets: [{ data: goalCounts, backgroundColor: COLORS, borderWidth: 0 }],
  };

  const lineData = {
    labels: last7Labels,
    datasets: [
      {
        label: "신청",
        data: last7Counts,
        borderColor: "#f97316",
        backgroundColor: "rgba(249,115,22,0.15)",
        pointBackgroundColor: "#f97316",
        pointRadius: 4,
        fill: true,
        tension: 0.3,
      },
    ],
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center">
        <p className="text-sm text-neutral-500">불러오는 중...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <div className="max-w-5xl mx-auto px-6 xl:px-0 py-16">
        {/* 헤더 */}
        <div>
          <h1 className="text-2xl md:text-4xl font-semibold text-white">신청 현황</h1>
          <p className="text-lg text-neutral-400 font-normal mt-3">AI 커피챗 — 관리자 대시보드</p>
        </div>

        {error && <p className="mt-6 text-sm text-red-400">{error}</p>}

        {/* 요약 그리드 */}
        <div className="mt-10 border border-white/10">
          <div className="grid grid-cols-2 md:grid-cols-4">
            {summaryItems.map((item, i) => (
              <div
                key={i}
                className={`px-5 py-5 ${i < 3 ? "border-r border-white/10" : ""} ${i < 2 ? "border-b border-white/10 md:border-b-0" : ""}`}
              >
                <p className="text-xs text-neutral-500">{item.label}</p>
                <p className="text-xl font-semibold text-white mt-1.5">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 구분선 */}
        <div className="border-t border-white/10 mt-16" />

        {/* 차트 섹션 */}
        <div className="mt-16">
          <p className="text-xs text-neutral-500 mb-6">분포 현황</p>
          <div className="border border-white/10">
            <div className="grid grid-cols-1 md:grid-cols-2">
              {/* 소속 팀 — 도넛 */}
              <div className="p-6 border-b border-white/10 md:border-r">
                <p className="text-xs text-neutral-400 mb-4">소속 팀별 신청 분포</p>
                {hasData ? (
                  <div className="h-52">
                    <Doughnut
                      data={doughnutData}
                      options={{
                        maintainAspectRatio: false,
                        plugins: { legend: legendStyle, tooltip: { callbacks: {}, ...tooltipStyle } },
                        cutout: "60%",
                      }}
                    />
                  </div>
                ) : (
                  <EmptyChart />
                )}
              </div>

              {/* AI 경험 — 수평 바 */}
              <div className="p-6 border-b border-white/10">
                <p className="text-xs text-neutral-400 mb-4">AI 도구 사용 경험</p>
                {hasData ? (
                  <div className="h-52">
                    <Bar
                      data={barData}
                      options={{
                        indexAxis: "y",
                        maintainAspectRatio: false,
                        plugins: { legend: { display: false }, tooltip: { ...tooltipStyle } },
                        scales: { x: { ...scaleX, beginAtZero: true, ticks: { ...scaleX.ticks, stepSize: 1 } }, y: scaleY },
                      }}
                    />
                  </div>
                ) : (
                  <EmptyChart />
                )}
              </div>

              {/* 배우고 싶은 것 — 파이 */}
              <div className="p-6 border-b border-white/10 md:border-b-0 md:border-r">
                <p className="text-xs text-neutral-400 mb-4">가장 배우고 싶은 것</p>
                {hasData ? (
                  <div className="h-52">
                    <Pie
                      data={pieData}
                      options={{
                        maintainAspectRatio: false,
                        plugins: { legend: legendStyle, tooltip: { ...tooltipStyle } },
                      }}
                    />
                  </div>
                ) : (
                  <EmptyChart />
                )}
              </div>

              {/* 일별 추이 — 라인 */}
              <div className="p-6 border-b border-white/10 md:border-b-0">
                <p className="text-xs text-neutral-400 mb-4">일별 신청 추이 (최근 7일)</p>
                <div className="h-52">
                  <Line
                    data={lineData}
                    options={{
                      maintainAspectRatio: false,
                      plugins: { legend: { display: false }, tooltip: { ...tooltipStyle } },
                      scales: {
                        x: scaleX,
                        y: { ...scaleY, beginAtZero: true, ticks: { ...scaleY.ticks, stepSize: 1 } },
                      },
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 구분선 */}
        <div className="border-t border-white/10 mt-16" />

        {/* 신청자 테이블 */}
        <div className="mt-16">
          <p className="text-xs text-neutral-500 mb-6">신청자 목록 ({signups.length}명)</p>
          <div className="border border-white/10 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  {["이름", "이메일", "소속 팀", "직급", "AI 경험", "배우고 싶은 것", "식이 제한", "신청일시"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs text-neutral-500 font-normal whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {signups.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-sm text-neutral-600">
                      신청 데이터가 없습니다
                    </td>
                  </tr>
                ) : (
                  signups.map((s) => (
                    <tr key={s.id} className="border-b border-white/5 hover:bg-white/[0.03] transition-colors">
                      <td className="px-4 py-3 text-neutral-200 whitespace-nowrap">{s.name}</td>
                      <td className="px-4 py-3 text-neutral-400 whitespace-nowrap">{s.email}</td>
                      <td className="px-4 py-3 text-neutral-300 whitespace-nowrap">{s.department}</td>
                      <td className="px-4 py-3 text-neutral-300 whitespace-nowrap">{s.position}</td>
                      <td className="px-4 py-3 text-neutral-400 whitespace-nowrap">{s.ai_experience}</td>
                      <td className="px-4 py-3 text-neutral-400 whitespace-nowrap">{s.learning_goal}</td>
                      <td
                        className={`px-4 py-3 whitespace-nowrap ${
                          s.dietary_restrictions
                            ? "bg-yellow-500/10 text-yellow-300"
                            : "text-neutral-600"
                        }`}
                      >
                        {s.dietary_restrictions || "—"}
                      </td>
                      <td className="px-4 py-3 text-neutral-500 whitespace-nowrap">{formatDateTime(s.created_at)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
