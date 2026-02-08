import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "여행 계획 생성 | AI 여행 플래너",
  description:
    "AI가 관광명소, 맛집, 이동수단을 고려한 최적의 여행 일정을 자동으로 생성합니다.",
};

export default function PlanLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
