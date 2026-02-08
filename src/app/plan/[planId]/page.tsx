"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Timeline } from "@/components/timeline";
import { LoadingSpinner } from "@/components/loading-spinner";
import { useSSE } from "@/hooks/use-sse";
import type { PlanItem } from "@/types";
import Link from "next/link";

type PlanData = {
  id: string;
  title: string;
  destinationId: string | null;
  startDate: string;
  endDate: string;
  travelers: number;
  totalBudget: number | null;
  status: string;
  items: PlanItem[];
};

export default function PlanDetailPage() {
  const params = useParams();
  const router = useRouter();
  const planId = params.planId as string;

  const [plan, setPlan] = useState<PlanData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { isStreaming, streamContent, startStream } = useSSE();
  const [generationDone, setGenerationDone] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const loadPlan = async () => {
      try {
        const res = await fetch(`/api/plan?id=${planId}`);
        if (!res.ok) {
          setError("일정을 찾을 수 없습니다.");
          setLoading(false);
          return;
        }
        const data = await res.json();
        setPlan(data);
        setLoading(false);
      } catch {
        setError("일정을 불러오는 중 오류가 발생했습니다.");
        setLoading(false);
      }
    };

    loadPlan();
  }, [planId, reloadKey]);

  const handleGenerate = async () => {
    setGenerationDone(false);
    await startStream(
      "/api/ai/generate",
      { planId },
      {
        onDone: () => {
          setGenerationDone(true);
          setReloadKey((k) => k + 1); // Reload plan with generated items
        },
        onError: (err) => {
          setError(err);
        },
      }
    );
  };

  const handleDelete = async () => {
    if (!confirm("이 일정을 삭제하시겠습니까?")) return;
    await fetch(`/api/plan?id=${planId}`, { method: "DELETE" });
    router.push("/my/plans");
  };

  if (loading) return <LoadingSpinner message="일정을 불러오는 중..." />;
  if (error)
    return (
      <div className="text-center py-12">
        <p className="text-red-500">{error}</p>
        <Link href="/my/plans" className="text-primary mt-4 inline-block">
          내 일정으로 돌아가기
        </Link>
      </div>
    );
  if (!plan) return null;

  const totalCost = plan.items.reduce(
    (sum, item) => sum + (item.estimatedCost || 0),
    0
  );

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">{plan.title}</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            {plan.startDate} ~ {plan.endDate} | {plan.travelers}명
            {plan.totalBudget &&
              ` | 예산 ${(plan.totalBudget / 10000).toFixed(0)}만원`}
          </p>
        </div>
        <div className="flex gap-2">
          {plan.status === "generated" && (
            <Link
              href={`/plan/${planId}/edit`}
              className="border border-gray-300 dark:border-gray-600 px-4 py-2 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              수정
            </Link>
          )}
          <button
            onClick={handleDelete}
            className="border border-red-300 text-red-600 px-4 py-2 rounded-lg text-sm hover:bg-red-50 dark:hover:bg-red-900/20"
          >
            삭제
          </button>
        </div>
      </div>

      {/* Status banner */}
      {plan.status === "draft" && plan.items.length === 0 && !isStreaming && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6 mb-8 text-center">
          <h2 className="text-lg font-bold mb-2">
            AI로 일정을 자동 생성하세요
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            여행지의 관광명소, 맛집, 이동수단을 고려한 최적의 일정을
            만들어드립니다.
          </p>
          <button
            onClick={handleGenerate}
            className="bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-light transition-colors"
          >
            AI 일정 생성하기
          </button>
        </div>
      )}

      {/* Streaming state */}
      {isStreaming && (
        <div className="mb-8">
          <LoadingSpinner message="AI가 일정을 생성하고 있습니다..." />
          {streamContent && (
            <div className="mt-4 bg-gray-50 dark:bg-gray-800 rounded-lg p-4 max-h-40 overflow-y-auto">
              <pre className="text-xs text-gray-500 whitespace-pre-wrap break-all">
                {streamContent}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* Generation done banner */}
      {generationDone && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 mb-6">
          <p className="text-sm text-green-800 dark:text-green-200">
            일정이 성공적으로 생성되었습니다!
          </p>
        </div>
      )}

      {/* Summary */}
      {plan.items.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-primary">
              {plan.items.length}
            </p>
            <p className="text-sm text-gray-500">총 일정 수</p>
          </div>
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-accent">
              {(totalCost / 10000).toFixed(1)}만원
            </p>
            <p className="text-sm text-gray-500">예상 총비용</p>
          </div>
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold">
              {new Set(plan.items.map((i) => i.dayNumber)).size}일
            </p>
            <p className="text-sm text-gray-500">여행 기간</p>
          </div>
        </div>
      )}

      {/* Timeline */}
      {plan.items.length > 0 && (
        <Timeline items={plan.items} startDate={plan.startDate} />
      )}
    </div>
  );
}
