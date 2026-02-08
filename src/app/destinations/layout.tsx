import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "여행지 목록 | AI 여행 플래너",
  description:
    "다양한 국내 여행지를 카테고리별로 탐색하세요. 자연, 도시, 역사, 해변 등 취향에 맞는 여행지를 찾아보세요.",
};

export default function DestinationsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
