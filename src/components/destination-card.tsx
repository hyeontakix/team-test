import Link from "next/link";

type Props = {
  id: string;
  name: string;
  region: string;
  description: string;
  category: string;
  avgBudgetPerDay: number;
  tags: string[];
};

const categoryEmoji: Record<string, string> = {
  자연: "🌿",
  도시: "🏙️",
  역사: "🏛️",
  해변: "🏖️",
  산: "⛰️",
};

export function DestinationCard({
  id,
  name,
  region,
  description,
  category,
  avgBudgetPerDay,
  tags,
}: Props) {
  return (
    <Link
      href={`/destinations/${id}`}
      className="block border border-gray-200 dark:border-gray-700 rounded-xl p-5 hover:shadow-lg transition-shadow bg-white dark:bg-gray-800"
    >
      <div className="flex items-start justify-between mb-2">
        <div>
          <span className="text-2xl mr-2">
            {categoryEmoji[category] || "📍"}
          </span>
          <h3 className="inline text-lg font-bold">{name}</h3>
        </div>
        <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
          {category}
        </span>
      </div>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
        {region}
      </p>
      <p className="text-sm text-gray-700 dark:text-gray-300 mb-3 line-clamp-2">
        {description}
      </p>
      <div className="flex items-center justify-between">
        <div className="flex gap-1 flex-wrap">
          {tags.slice(0, 4).map((tag) => (
            <span
              key={tag}
              className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded"
            >
              #{tag}
            </span>
          ))}
        </div>
        <span className="text-sm font-medium text-accent">
          ~{(avgBudgetPerDay / 10000).toFixed(0)}만원/일
        </span>
      </div>
    </Link>
  );
}
