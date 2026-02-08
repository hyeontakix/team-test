"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function PlanForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedDest = searchParams.get("dest") || "";

  const [destinations, setDestinations] = useState<
    { id: string; name: string; region: string; category: string; avgBudgetPerDay: number }[]
  >([]);
  const [selectedDest, setSelectedDest] = useState(preselectedDest);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [travelers, setTravelers] = useState(2);
  const [totalBudget, setTotalBudget] = useState<number | "">("");
  const [style, setStyle] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadDestinations = async () => {
      try {
        setError(null);
        const res = await fetch("/api/destinations");
        if (!res.ok) throw new Error("서버 오류가 발생했습니다.");
        const data = await res.json();
        setDestinations(data);
      } catch {
        setError("여행지 목록을 불러오는 데 실패했습니다.");
      }
    };
    loadDestinations();
  }, []);

  // Set default dates (1 week from now, 2 nights)
  useEffect(() => {
    const start = new Date();
    start.setDate(start.getDate() + 7);
    const end = new Date(start);
    end.setDate(end.getDate() + 2);
    setStartDate(start.toISOString().split("T")[0]);
    setEndDate(end.toISOString().split("T")[0]);
  }, []);

  const handleCreate = async () => {
    if (!selectedDest || !startDate || !endDate) return;

    setCreating(true);
    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destinationId: selectedDest,
          startDate,
          endDate,
          travelers,
          totalBudget: totalBudget || undefined,
          preferences: style ? { style } : undefined,
        }),
      });

      const plan = await res.json();
      if (plan.id) {
        router.push(`/plan/${plan.id}`);
      }
    } catch {
      alert("일정 생성 중 오류가 발생했습니다.");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">새 여행 일정 만들기</h1>

      {error && (
        <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400 text-sm">
          {error}
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 max-w-xl">
        {/* Destination */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">
            여행지 선택
          </label>
          <select
            value={selectedDest}
            onChange={(e) => setSelectedDest(e.target.value)}
            className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-900"
          >
            <option value="">여행지를 선택하세요</option>
            {destinations.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.region})
              </option>
            ))}
          </select>
        </div>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              시작일
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">
              종료일
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-900"
            />
          </div>
        </div>

        {/* Travelers */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">
            여행 인원
          </label>
          <input
            type="number"
            min={1}
            max={20}
            value={travelers}
            onChange={(e) => setTravelers(parseInt(e.target.value) || 1)}
            className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-900"
          />
        </div>

        {/* Budget */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">
            총 예산 (원, 선택)
          </label>
          <input
            type="number"
            placeholder="예: 500000"
            value={totalBudget}
            onChange={(e) =>
              setTotalBudget(e.target.value ? parseInt(e.target.value) : "")
            }
            className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-900"
          />
        </div>

        {/* Style */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">
            여행 스타일 (선택)
          </label>
          <select
            value={style}
            onChange={(e) => setStyle(e.target.value)}
            className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-900"
          >
            <option value="">선택 안 함</option>
            <option value="힐링">힐링 (여유로운 일정)</option>
            <option value="알찬">알찬 (빡빡한 일정)</option>
            <option value="맛집투어">맛집투어 (맛집 중심)</option>
            <option value="액티비티">액티비티 (체험 중심)</option>
            <option value="관광">관광 (명소 중심)</option>
          </select>
        </div>

        <button
          onClick={handleCreate}
          disabled={!selectedDest || !startDate || !endDate || creating}
          className="w-full bg-primary text-white py-3 rounded-lg font-semibold hover:bg-primary-light transition-colors disabled:opacity-50"
        >
          {creating ? "생성 중..." : "일정 생성하기"}
        </button>
      </div>
    </div>
  );
}

export default function PlanStartPage() {
  return (
    <Suspense>
      <PlanForm />
    </Suspense>
  );
}
