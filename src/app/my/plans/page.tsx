"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LoadingSpinner } from "@/components/loading-spinner";

type Plan = {
  id: string;
  title: string;
  destinationId: string | null;
  startDate: string;
  endDate: string;
  travelers: number;
  totalBudget: number | null;
  status: string;
  createdAt: string;
};

const statusLabels: Record<string, { label: string; color: string }> = {
  draft: { label: "초안", color: "bg-gray-200 text-gray-700" },
  generated: { label: "생성완료", color: "bg-green-100 text-green-700" },
  confirmed: { label: "확정", color: "bg-blue-100 text-blue-700" },
};

export default function MyPlansPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPlans = async () => {
    try {
      setError(null);
      setLoading(true);
      const res = await fetch("/api/plan");
      if (!res.ok) throw new Error("서버 오류가 발생했습니다.");
      const data = await res.json();
      setPlans(data);
    } catch {
      setError("일정 목록을 불러오는 데 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const handleDelete = async (planId: string) => {
    if (!confirm("이 일정을 삭제하시겠습니까?")) return;
    await fetch(`/api/plan?id=${planId}`, { method: "DELETE" });
    setPlans((prev) => prev.filter((p) => p.id !== planId));
  };

  if (loading) return <LoadingSpinner />;
  if (error)
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-gray-500 dark:text-gray-400 mb-4">{error}</p>
        <button
          onClick={fetchPlans}
          className="bg-primary text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-primary-light transition-colors text-sm"
        >
          다시 시도
        </button>
      </div>
    );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">내 여행 일정</h1>
        <Link
          href="/plan"
          className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-light transition-colors"
        >
          새 일정 만들기
        </Link>
      </div>

      {plans.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-4xl mb-4"><span aria-hidden="true">🧳</span></p>
          <h2 className="text-lg font-bold mb-2">아직 일정이 없습니다</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            AI와 함께 첫 여행 일정을 만들어보세요!
          </p>
          <div className="flex gap-3 justify-center">
            <Link
              href="/recommend"
              className="bg-primary text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-primary-light"
            >
              여행지 추천 받기
            </Link>
            <Link
              href="/plan"
              className="border border-gray-300 dark:border-gray-600 px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              직접 일정 만들기
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {plans.map((plan) => {
            const statusInfo = statusLabels[plan.status] || statusLabels.draft;
            return (
              <div
                key={plan.id}
                className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-5 flex items-center justify-between"
              >
                <Link
                  href={`/plan/${plan.id}`}
                  className="flex-1 min-w-0"
                >
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-bold truncate">{plan.title}</h3>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${statusInfo.color}`}
                    >
                      {statusInfo.label}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {plan.startDate} ~ {plan.endDate} | {plan.travelers}명
                    {plan.totalBudget &&
                      ` | ${(plan.totalBudget / 10000).toFixed(0)}만원`}
                  </p>
                </Link>
                <button
                  onClick={() => handleDelete(plan.id)}
                  className="ml-4 text-gray-400 hover:text-red-500 transition-colors text-sm"
                >
                  삭제
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
