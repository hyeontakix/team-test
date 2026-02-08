"use client";

import type { PlanItem } from "@/types";

type Props = {
  items: PlanItem[];
  startDate: string;
};

const typeColors: Record<string, string> = {
  관광지: "bg-blue-500",
  맛집: "bg-orange-500",
  카페: "bg-amber-600",
  숙소: "bg-purple-500",
  체험: "bg-green-500",
  이동: "bg-gray-400",
};

const typeIcons: Record<string, string> = {
  관광지: "🏛️",
  맛집: "🍽️",
  카페: "☕",
  숙소: "🏨",
  체험: "🎯",
  이동: "🚗",
};

export function Timeline({ items, startDate }: Props) {
  // Group by day
  const days = new Map<number, PlanItem[]>();
  for (const item of items) {
    const existing = days.get(item.dayNumber) || [];
    existing.push(item);
    days.set(item.dayNumber, existing);
  }

  const startDateObj = new Date(startDate);

  return (
    <div className="space-y-8">
      {Array.from(days.entries()).map(([dayNumber, dayItems]) => {
        const dayDate = new Date(startDateObj);
        dayDate.setDate(dayDate.getDate() + dayNumber - 1);
        const dateStr = dayDate.toLocaleDateString("ko-KR", {
          month: "long",
          day: "numeric",
          weekday: "short",
        });

        return (
          <div key={dayNumber}>
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <span className="bg-primary text-white text-sm px-3 py-1 rounded-full">
                Day {dayNumber}
              </span>
              <span className="text-gray-500 dark:text-gray-400 text-sm">
                {dateStr}
              </span>
            </h3>

            <div className="relative pl-8">
              {/* Timeline line */}
              <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-gray-200 dark:bg-gray-700" />

              <div className="space-y-4">
                {dayItems
                  .sort((a, b) => a.orderInDay - b.orderInDay)
                  .map((item) => (
                    <div key={item.id} className="relative">
                      {/* Timeline dot */}
                      <div
                        className={`absolute -left-5 top-3 w-3 h-3 rounded-full ${
                          typeColors[item.spotType] || "bg-gray-400"
                        } ring-2 ring-white dark:ring-gray-900`}
                      />

                      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">
                              {typeIcons[item.spotType] || "📍"}
                            </span>
                            <div>
                              <h4 className="font-semibold">
                                {item.spotName}
                              </h4>
                              <span className="text-xs text-gray-500">
                                {item.spotType}
                              </span>
                            </div>
                          </div>
                          <div className="text-right text-sm">
                            {item.startTime && item.endTime && (
                              <p className="text-gray-600 dark:text-gray-400">
                                {item.startTime} - {item.endTime}
                              </p>
                            )}
                            {item.estimatedCost != null && item.estimatedCost > 0 && (
                              <p className="text-accent font-medium">
                                {item.estimatedCost.toLocaleString()}원
                              </p>
                            )}
                          </div>
                        </div>

                        {(item.transportMode || item.note) && (
                          <div className="mt-2 pt-2 border-t border-gray-100 dark:border-gray-700 flex gap-3 text-xs text-gray-500">
                            {item.transportMode && (
                              <span>🚌 {item.transportMode}</span>
                            )}
                            {item.note && <span>{item.note}</span>}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
