export function LoadingSpinner({ message }: { message?: string }) {
  return (
    <div role="status" aria-label="로딩 중" className="flex flex-col items-center justify-center py-12">
      <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      {message && (
        <p className="mt-4 text-sm text-gray-500 dark:text-gray-400 animate-pulse">
          {message}
        </p>
      )}
    </div>
  );
}
