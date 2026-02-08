"use client";

import { useEffect, useMemo, useState } from "react";
import { DestinationCard } from "@/components/destination-card";
import { LoadingSpinner } from "@/components/loading-spinner";

type Destination = {
  id: string;
  name: string;
  region: string;
  description: string;
  category: string;
  avgBudgetPerDay: number;
  tags: string[];
};

const CATEGORIES = ["전체", "자연", "도시", "역사", "해변"];

export default function DestinationsPage() {
  const [allDestinations, setAllDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState("전체");

  useEffect(() => {
    const fetchDestinations = async () => {
      try {
        setError(null);
        const res = await fetch("/api/destinations");
        if (!res.ok) throw new Error("서버 오류가 발생했습니다.");
        const data = await res.json();
        setAllDestinations(data);
      } catch {
        setError("여행지 정보를 불러오는 데 실패했습니다.");
      } finally {
        setLoading(false);
      }
    };

    fetchDestinations();
  }, []);

  const destinations = useMemo(
    () =>
      filter === "전체"
        ? allDestinations
        : allDestinations.filter((d) => d.category === filter),
    [allDestinations, filter]
  );

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">여행지 탐색</h1>

      {/* Category filter */}
      <div className="flex gap-2 mb-6">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            aria-pressed={filter === cat}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              filter === cat
                ? "bg-primary text-white"
                : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400 mb-4">{error}</p>
          <button
            onClick={() => {
              setLoading(true);
              setError(null);
              fetch("/api/destinations")
                .then((res) => {
                  if (!res.ok) throw new Error();
                  return res.json();
                })
                .then((data) => setAllDestinations(data))
                .catch(() => setError("여행지 정보를 불러오는 데 실패했습니다."))
                .finally(() => setLoading(false));
            }}
            className="bg-primary text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-primary-light transition-colors text-sm"
          >
            다시 시도
          </button>
        </div>
      ) : destinations.length === 0 ? (
        <p className="text-center text-gray-500 py-12">
          해당 카테고리의 여행지가 없습니다.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {destinations.map((dest) => (
            <DestinationCard key={dest.id} {...dest} />
          ))}
        </div>
      )}
    </div>
  );
}
