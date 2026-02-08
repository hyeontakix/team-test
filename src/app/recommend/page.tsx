"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoadingSpinner } from "@/components/loading-spinner";
import type { Recommendation } from "@/types";

const CATEGORIES = ["전체", "자연", "도시", "역사", "해변", "산"];
const TAGS = [
  "힐링",
  "맛집",
  "커플",
  "가족",
  "친구",
  "문화",
  "해변",
  "자연",
  "역사",
  "쇼핑",
  "야경",
  "사진",
];
const REGIONS = [
  "전체",
  "서울특별시",
  "부산광역시",
  "제주특별자치도",
  "강원특별자치도",
  "경상북도",
  "전라북도",
  "전라남도",
];

export default function RecommendPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Recommendation[] | null>(null);
  const [message, setMessage] = useState("");

  // Form state
  const [region, setRegion] = useState("전체");
  const [category, setCategory] = useState("전체");
  const [travelers, setTravelers] = useState(2);
  const [budgetPerDay, setBudgetPerDay] = useState<number | "">("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async () => {
    setLoading(true);
    setResults(null);
    setMessage("");

    try {
      const body: Record<string, unknown> = { travelers };
      if (region !== "전체") body.region = region;
      if (category !== "전체") body.category = category;
      if (budgetPerDay) body.budgetPerDay = budgetPerDay;
      if (selectedTags.length > 0) body.tags = selectedTags;

      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (data.recommendations) {
        setResults(data.recommendations);
      }
      if (data.message) {
        setMessage(data.message);
      }
    } catch {
      setMessage("추천 요청 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePlan = async (destinationId: string) => {
    const today = new Date();
    const start = new Date(today);
    start.setDate(start.getDate() + 7);
    const end = new Date(start);
    end.setDate(end.getDate() + 2);

    const res = await fetch("/api/plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        destinationId,
        startDate: start.toISOString().split("T")[0],
        endDate: end.toISOString().split("T")[0],
        travelers,
        totalBudget: budgetPerDay
          ? budgetPerDay *
            Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))) *
            travelers
          : undefined,
      }),
    });

    const plan = await res.json();
    if (plan.id) {
      router.push(`/plan/${plan.id}`);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">여행지 추천</h1>

      {/* Input Form */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Region */}
          <div>
            <label htmlFor="region-select" className="block text-sm font-medium mb-2">
              선호 지역
            </label>
            <select
              id="region-select"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-900"
            >
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {/* Category */}
          <div>
            <label htmlFor="category-select" className="block text-sm font-medium mb-2">
              여행 카테고리
            </label>
            <select
              id="category-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-900"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Travelers */}
          <div>
            <label htmlFor="travelers-input" className="block text-sm font-medium mb-2">
              여행 인원
            </label>
            <input
              id="travelers-input"
              type="number"
              min={1}
              max={20}
              value={travelers}
              onChange={(e) => setTravelers(parseInt(e.target.value) || 1)}
              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-900"
            />
          </div>

          {/* Budget */}
          <div>
            <label htmlFor="budget-input" className="block text-sm font-medium mb-2">
              1인 1일 예산 (원)
            </label>
            <input
              id="budget-input"
              type="number"
              placeholder="예: 100000"
              value={budgetPerDay}
              onChange={(e) =>
                setBudgetPerDay(e.target.value ? parseInt(e.target.value) : "")
              }
              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-900"
            />
          </div>
        </div>

        {/* Tags */}
        <div className="mt-6">
          <label className="block text-sm font-medium mb-2">
            여행 스타일 (복수 선택)
          </label>
          <div className="flex flex-wrap gap-2">
            {TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                aria-pressed={selectedTags.includes(tag)}
                className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                  selectedTags.includes(tag)
                    ? "bg-primary text-white"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="mt-6 w-full bg-primary text-white py-3 rounded-lg font-semibold hover:bg-primary-light transition-colors disabled:opacity-50"
        >
          {loading ? "AI가 추천 중..." : "추천 받기"}
        </button>
      </div>

      {/* Loading */}
      {loading && <LoadingSpinner message="AI가 최적의 여행지를 찾고 있습니다..." />}

      {/* Message */}
      {message && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 mb-6">
          <p className="text-sm text-amber-800 dark:text-amber-200">
            {message}
          </p>
        </div>
      )}

      {/* Results */}
      {results && results.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold">추천 결과</h2>
          {results.map((rec, i) => (
            <div
              key={rec.destinationId}
              className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <span className="text-sm text-primary font-bold mr-2">
                    #{i + 1}
                  </span>
                  <h3 className="inline text-xl font-bold">
                    {rec.destination?.name || rec.destinationId}
                  </h3>
                  {rec.destination && (
                    <span className="ml-2 text-sm text-gray-500">
                      {rec.destination.region}
                    </span>
                  )}
                </div>
                <span className="text-accent font-bold">
                  ~{(rec.estimatedDailyBudget / 10000).toFixed(0)}만원/일
                </span>
              </div>

              <p className="text-gray-700 dark:text-gray-300 mb-3">
                {rec.reason}
              </p>

              <div className="flex flex-wrap gap-2 mb-4">
                {rec.highlights.map((h) => (
                  <span
                    key={h}
                    className="text-xs bg-primary/10 text-primary px-2 py-1 rounded"
                  >
                    {h}
                  </span>
                ))}
              </div>

              <button
                onClick={() => handleCreatePlan(rec.destinationId)}
                className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-light transition-colors"
              >
                이 여행지로 일정 만들기
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
