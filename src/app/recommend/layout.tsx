import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI 여행 추천 | AI 여행 플래너",
  description:
    "예산, 인원, 여행 스타일을 입력하면 AI가 최적의 여행지를 추천합니다. 맞춤형 여행지 추천 서비스를 이용해보세요.",
};

export default function RecommendLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
