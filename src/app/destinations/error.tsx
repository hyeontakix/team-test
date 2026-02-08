"use client";

import { useEffect } from "react";

export default function DestinationsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center py-20">
      <h2 className="text-2xl font-bold mb-4">여행지 정보를 불러올 수 없습니다</h2>
      <p className="text-gray-500 dark:text-gray-400 mb-6 text-center max-w-md">
        여행지 데이터를 가져오는 중 오류가 발생했습니다. 다시 시도해 주세요.
      </p>
      <button
        onClick={reset}
        className="bg-primary text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-primary-light transition-colors text-sm"
      >
        다시 시도
      </button>
    </div>
  );
}
