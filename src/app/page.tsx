import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center">
      <h1 className="text-4xl font-bold mb-4">
        AI 여행 플래너
      </h1>
      <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-xl">
        예산, 일정, 취향을 알려주세요. AI가 최적의 여행지를 추천하고
        상세한 여행 일정을 자동으로 생성합니다.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-3xl mb-12">
        <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-6 bg-white dark:bg-gray-800">
          <div className="text-3xl mb-3"><span aria-hidden="true">🎯</span></div>
          <h3 className="font-bold mb-2">맞춤 추천</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            예산, 인원, 취향에 맞는 최적의 여행지를 AI가 추천합니다
          </p>
        </div>
        <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-6 bg-white dark:bg-gray-800">
          <div className="text-3xl mb-3"><span aria-hidden="true">📋</span></div>
          <h3 className="font-bold mb-2">자동 일정</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            관광지, 맛집, 이동수단까지 포함한 상세 일정을 자동 생성합니다
          </p>
        </div>
        <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-6 bg-white dark:bg-gray-800">
          <div className="text-3xl mb-3"><span aria-hidden="true">💬</span></div>
          <h3 className="font-bold mb-2">AI 수정</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            대화형으로 일정을 수정하고 자유롭게 커스터마이즈할 수 있습니다
          </p>
        </div>
      </div>

      <div className="flex gap-4">
        <Link
          href="/recommend"
          className="bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-light transition-colors"
        >
          여행 추천 받기
        </Link>
        <Link
          href="/destinations"
          className="border border-gray-300 dark:border-gray-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        >
          여행지 둘러보기
        </Link>
      </div>
    </div>
  );
}
