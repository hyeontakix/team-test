"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { LoadingSpinner } from "@/components/loading-spinner";

type SpotData = {
  id: string;
  name: string;
  type: string;
  description: string;
  priceRange: string;
  rating: number | null;
  stayDurationMin: number;
  tags: string[];
  openingHours: string | null;
};

type DestinationData = {
  id: string;
  name: string;
  region: string;
  description: string;
  category: string;
  avgBudgetPerDay: number;
  tags: string[];
  spots: SpotData[];
};

const typeIcons: Record<string, string> = {
  관광지: "🏛️",
  맛집: "🍽️",
  카페: "☕",
  숙소: "🏨",
  체험: "🎯",
};

export default function DestinationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const destId = params.destId as string;

  const [destination, setDestination] = useState<DestinationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDestination = async () => {
    try {
      setError(null);
      setLoading(true);
      const res = await fetch(`/api/destinations?id=${destId}`);
      if (!res.ok) {
        router.push("/destinations");
        return;
      }
      const data = await res.json();
      setDestination(data);
    } catch {
      setError("여행지 상세 정보를 불러오는 데 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDestination();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destId]);

  if (loading) return <LoadingSpinner />;
  if (error)
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-gray-500 dark:text-gray-400 mb-4">{error}</p>
        <button
          onClick={fetchDestination}
          className="bg-primary text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-primary-light transition-colors text-sm"
        >
          다시 시도
        </button>
      </div>
    );
  if (!destination) return null;

  const spotsByType = new Map<string, SpotData[]>();
  for (const spot of destination.spots) {
    const existing = spotsByType.get(spot.type) || [];
    existing.push(spot);
    spotsByType.set(spot.type, existing);
  }

  return (
    <div>
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
        <Link href="/destinations" className="hover:text-primary">
          여행지 탐색
        </Link>
        <span>/</span>
        <span>{destination.name}</span>
      </div>

      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">{destination.name}</h1>
            <p className="text-gray-500 dark:text-gray-400 mb-3">
              {destination.region} | {destination.category}
            </p>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              {destination.description}
            </p>
            <div className="flex flex-wrap gap-2 mb-4">
              {destination.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
          <div className="text-right shrink-0">
            <p className="text-2xl font-bold text-accent">
              ~{(destination.avgBudgetPerDay / 10000).toFixed(0)}만원
            </p>
            <p className="text-xs text-gray-500">1인 1일 평균</p>
          </div>
        </div>

        <Link
          href={`/plan?dest=${destination.id}`}
          className="inline-block bg-primary text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-primary-light transition-colors text-sm"
        >
          이 여행지로 일정 만들기
        </Link>
      </div>

      {/* Spots by type */}
      {Array.from(spotsByType.entries()).map(([type, spots]) => (
        <div key={type} className="mb-6">
          <h2 className="text-xl font-bold mb-3">
            {typeIcons[type] || "📍"} {type}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {spots.map((spot) => (
              <div
                key={spot.id}
                className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4"
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold">{spot.name}</h3>
                  {spot.rating && (
                    <span className="text-sm text-accent font-medium">
                      ★ {spot.rating.toFixed(1)}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  {spot.description}
                </p>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <div className="flex gap-2">
                    <span>💰 {spot.priceRange}</span>
                    <span>⏱ {spot.stayDurationMin}분</span>
                    {spot.openingHours && (
                      <span>🕐 {spot.openingHours}</span>
                    )}
                  </div>
                  <div className="flex gap-1">
                    {spot.tags.slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
