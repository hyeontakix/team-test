"use client";

import { useState, useCallback, useRef } from "react";

type SSEOptions = {
  onChunk?: (chunk: string) => void;
  onDone?: (data: unknown) => void;
  onError?: (error: string) => void;
};

export function useSSE() {
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamContent, setStreamContent] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  const startStream = useCallback(
    async (url: string, body: unknown, options?: SSEOptions) => {
      setIsStreaming(true);
      setStreamContent("");

      abortRef.current = new AbortController();

      try {
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          signal: abortRef.current.signal,
        });

        if (!response.ok) {
          const error = await response.json();
          options?.onError?.(error.error || "요청 처리 중 오류가 발생했습니다.");
          setIsStreaming(false);
          return;
        }

        // Check if response is SSE stream
        const contentType = response.headers.get("content-type");
        if (contentType?.includes("text/event-stream")) {
          const reader = response.body?.getReader();
          const decoder = new TextDecoder();
          let buffer = "";

          if (!reader) {
            options?.onError?.("스트림을 읽을 수 없습니다.");
            setIsStreaming(false);
            return;
          }

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n\n");
            buffer = lines.pop() || "";

            for (const line of lines) {
              if (line.startsWith("data: ")) {
                try {
                  const data = JSON.parse(line.slice(6));
                  if (data.error) {
                    options?.onError?.(data.error);
                  } else if (data.done) {
                    options?.onDone?.(data.plan || data.response);
                  } else if (data.chunk) {
                    setStreamContent((prev) => prev + data.chunk);
                    options?.onChunk?.(data.chunk);
                  }
                } catch {
                  // Ignore parse errors for partial data
                }
              }
            }
          }
        } else {
          // Regular JSON response (e.g. cached)
          const data = await response.json();
          options?.onDone?.(data);
        }
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          options?.onError?.("연결 중 오류가 발생했습니다.");
        }
      } finally {
        setIsStreaming(false);
      }
    },
    []
  );

  const abort = useCallback(() => {
    abortRef.current?.abort();
    setIsStreaming(false);
  }, []);

  return { isStreaming, streamContent, startStream, abort };
}
