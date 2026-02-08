import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "내 여행 계획 | AI 여행 플래너",
  description:
    "내가 만든 여행 일정을 확인하고 관리하세요. AI로 생성한 일정을 수정하거나 새로운 일정을 만들 수 있습니다.",
};

export default function MyPlansLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
