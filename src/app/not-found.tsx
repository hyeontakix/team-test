import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <h2 className="text-4xl font-bold mb-4">404</h2>
      <p className="text-lg text-gray-500 dark:text-gray-400 mb-6 text-center max-w-md">
        요청하신 페이지를 찾을 수 없습니다.
      </p>
      <Link
        href="/"
        className="bg-primary text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-primary-light transition-colors text-sm"
      >
        홈으로 돌아가기
      </Link>
    </div>
  );
}
