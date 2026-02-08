"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { LoadingSpinner } from "@/components/loading-spinner";
import { useSSE } from "@/hooks/use-sse";
import type { PlanItem } from "@/types";
import Link from "next/link";

type PlanData = {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  travelers: number;
  status: string;
  items: PlanItem[];
};

type ChatMessage = {
  role: "user" | "ai";
  content: string;
};

export default function PlanEditPage() {
  const params = useParams();
  const planId = params.planId as string;
  const router = useRouter();

  const [plan, setPlan] = useState<PlanData | null>(null);
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const { isStreaming, startStream } = useSSE();
  const [reloadKey, setReloadKey] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const loadPlan = async () => {
      const res = await fetch(`/api/plan?id=${planId}`);
      if (!res.ok) {
        router.push("/my/plans");
        return;
      }
      const data = await res.json();
      setPlan(data);
      setLoading(false);
    };

    loadPlan();
  }, [planId, router, reloadKey]);

  const handleSend = async () => {
    if (!input.trim() || isStreaming) return;

    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);

    await startStream(
      "/api/ai/chat",
      { planId, message: userMessage },
      {
        onDone: (data: unknown) => {
          const response = data as { message?: string };
          setMessages((prev) => [
            ...prev,
            {
              role: "ai",
              content:
                response?.message || "수정 사항이 반영되었습니다.",
            },
          ]);
          setReloadKey((k) => k + 1);
        },
        onError: (err) => {
          setMessages((prev) => [
            ...prev,
            { role: "ai", content: `오류: ${err}` },
          ]);
        },
      }
    );
  };

  if (loading) return <LoadingSpinner message="일정을 불러오는 중..." />;
  if (!plan) return null;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">일정 수정</h1>
        <Link
          href={`/plan/${planId}`}
          className="text-primary text-sm hover:underline"
        >
          상세 보기로 돌아가기
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Current plan items */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 max-h-[50vh] lg:max-h-[70vh] overflow-y-auto">
          <h2 className="font-bold mb-4">현재 일정</h2>
          {plan.items.length === 0 ? (
            <p className="text-gray-500 text-sm">아직 일정이 없습니다.</p>
          ) : (
            <div className="space-y-2">
              {plan.items.map((item) => (
                <div
                  key={item.id}
                  className="border border-gray-100 dark:border-gray-700 rounded-lg p-3 text-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">
                      Day {item.dayNumber}-{item.orderInDay}:{" "}
                      {item.spotName}
                    </span>
                    <span className="text-xs text-gray-500">
                      {item.spotType}
                    </span>
                  </div>
                  {item.startTime && (
                    <p className="text-xs text-gray-500 mt-1">
                      {item.startTime} - {item.endTime}
                      {item.estimatedCost
                        ? ` | ${item.estimatedCost.toLocaleString()}원`
                        : ""}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Chat interface */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 flex flex-col max-h-[50vh] lg:max-h-[70vh]">
          <h2 className="font-bold mb-4">AI와 대화하며 수정</h2>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto space-y-3 mb-4">
            {messages.length === 0 && (
              <div className="text-center py-8">
                <p className="text-sm text-gray-500">
                  일정을 수정하고 싶은 부분을 말해주세요.
                </p>
                <div className="mt-3 space-y-1">
                  <p className="text-xs text-gray-400">
                    예: &quot;2일차에 카페를 추가해줘&quot;
                  </p>
                  <p className="text-xs text-gray-400">
                    예: &quot;맛집을 더 넣어줘&quot;
                  </p>
                  <p className="text-xs text-gray-400">
                    예: &quot;일정을 좀 더 여유롭게 바꿔줘&quot;
                  </p>
                </div>
              </div>
            )}
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg px-4 py-2 text-sm ${
                    msg.role === "user"
                      ? "bg-primary text-white"
                      : "bg-gray-100 dark:bg-gray-700"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {isStreaming && (
              <div className="flex justify-start">
                <div className="bg-gray-100 dark:bg-gray-700 rounded-lg px-4 py-2 text-sm animate-pulse">
                  AI가 생각하고 있습니다...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="수정할 내용을 입력하세요..."
              disabled={isStreaming}
              className="flex-1 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-900 disabled:opacity-50"
            />
            <button
              onClick={handleSend}
              disabled={isStreaming || !input.trim()}
              className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-light disabled:opacity-50"
            >
              전송
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
