"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

const DEPARTMENTS = ["프로덕트", "마케팅", "세일즈", "컨설팅", "개발", "디자인", "경영지원", "기타"];
const AI_EXPERIENCES = ["처음이에요", "ChatGPT 정도 써봤어요", "Claude도 써봤어요", "Claude Code까지 써봤어요"];
const LEARNING_GOALS = ["업무 자동화", "데이터 분석", "웹서비스 만들기", "AI 도구 전반", "기타"];

interface FormState {
  name: string;
  email: string;
  department: string;
  position: string;
  aiExperience: string;
  learningGoal: string;
  dietaryRestrictions: string;
}

const INPUT = "w-full h-10 px-3 text-sm text-white bg-white/5 rounded-lg outline-none focus:bg-white/10 transition-colors placeholder:text-neutral-600";
const LABEL = "block text-xs text-neutral-400 mb-1.5";

function SelectField({
  label,
  name,
  value,
  onChange,
  options,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options: string[];
}) {
  return (
    <div>
      <label className={LABEL}>{label}</label>
      <div className="relative">
        <select
          name={name}
          value={value}
          onChange={onChange}
          required
          className="w-full h-10 px-3 pr-8 text-sm text-white bg-white/5 rounded-lg outline-none focus:bg-white/10 transition-colors appearance-none cursor-pointer"
        >
          <option value="" disabled>
            선택해주세요
          </option>
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
          <svg className="w-3.5 h-3.5 text-neutral-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [form, setForm] = useState<FormState>({
    name: "",
    email: "",
    department: "",
    position: "",
    aiExperience: "",
    learningGoal: "",
    dietaryRestrictions: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setError("서버 연결 설정이 완료되지 않았습니다. 관리자에게 문의해주세요.");
      return;
    }
    setLoading(true);
    setError("");

    const { error: dbError } = await supabase.from("signups").insert({
      name: form.name,
      email: form.email,
      department: form.department,
      position: form.position,
      ai_experience: form.aiExperience,
      learning_goal: form.learningGoal,
      dietary_restrictions: form.dietaryRestrictions || null,
    });

    setLoading(false);

    if (dbError) {
      if (dbError.code === "23505") {
        setError("이미 신청된 이메일 주소입니다.");
      } else {
        setError("신청 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
      }
      return;
    }

    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center px-6">
        <div className="max-w-2xl w-full text-center">
          <p className="text-2xl md:text-4xl font-semibold text-white">신청이 완료됐어요</p>
          <p className="text-lg text-neutral-400 font-normal mt-3">당일 행사장에서 뵙겠습니다.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <div className="max-w-2xl mx-auto px-6 md:px-0 py-16">
        {/* 헤더 */}
        <div>
          <h1 className="text-2xl md:text-4xl font-semibold text-white">AI 커피챗 사전 신청</h1>
          <p className="text-lg text-neutral-400 font-normal mt-3">Claude와 함께하는 실전 AI 워크숍</p>
          <p className="text-base text-neutral-300 leading-relaxed max-w-lg mt-6">
            실무에서 바로 쓸 수 있는 AI 활용법을 배웁니다. 신청서를 제출하시면 확정 안내 메일을 보내드립니다.
          </p>
        </div>

        {/* 행사 정보 2×2 그리드 */}
        <div className="mt-10 border border-white/10">
          <div className="grid grid-cols-1 md:grid-cols-2">
            {[
              { label: "일시", value: "2026년 6월 5일 (금) 오후 2시" },
              { label: "장소", value: "서울 강남구 — 상세 장소 추후 안내" },
              { label: "대상", value: "전사 구성원 누구나" },
              { label: "준비물", value: "노트북, 궁금한 것" },
            ].map((item, i) => (
              <div
                key={i}
                className={`px-5 py-4 ${i % 2 === 0 ? "md:border-r border-white/10" : ""} ${i < 2 ? "border-b border-white/10" : ""}`}
              >
                <p className="text-xs text-neutral-500">{item.label}</p>
                <p className="text-sm text-white mt-1">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 구분선 */}
        <div className="border-t border-white/10 mt-16" />

        {/* 신청 폼 */}
        <form onSubmit={handleSubmit} className="mt-16 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={LABEL}>이름</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                className={INPUT}
                placeholder="홍길동"
              />
            </div>
            <div>
              <label className={LABEL}>이메일</label>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                required
                className={INPUT}
                placeholder="you@company.com"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <SelectField
              label="소속 팀"
              name="department"
              value={form.department}
              onChange={handleChange}
              options={DEPARTMENTS}
            />
            <div>
              <label className={LABEL}>직급</label>
              <input
                name="position"
                value={form.position}
                onChange={handleChange}
                required
                className={INPUT}
                placeholder="매니저"
              />
            </div>
          </div>

          <SelectField
            label="AI 도구 사용 경험"
            name="aiExperience"
            value={form.aiExperience}
            onChange={handleChange}
            options={AI_EXPERIENCES}
          />

          <SelectField
            label="강의에서 가장 배우고 싶은 것"
            name="learningGoal"
            value={form.learningGoal}
            onChange={handleChange}
            options={LEARNING_GOALS}
          />

          <div>
            <label className={LABEL}>식이 제한 / 알레르기 (선택)</label>
            <input
              name="dietaryRestrictions"
              value={form.dietaryRestrictions}
              onChange={handleChange}
              className={INPUT}
              placeholder="없으면 비워두세요"
            />
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}

          <div className="mt-8">
            <button
              type="submit"
              disabled={loading}
              className="h-10 px-8 rounded-full bg-orange-500 hover:bg-orange-400 text-white text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "제출 중..." : "신청하기"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
