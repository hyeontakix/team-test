import { Ollama } from "ollama";

const OLLAMA_HOST = process.env.OLLAMA_HOST ?? "http://localhost:11434";
const MODEL = process.env.OLLAMA_MODEL ?? "llama3:8b";

const ollama = new Ollama({ host: OLLAMA_HOST });

export async function generateJSON<T>(
  prompt: string,
  systemPrompt: string
): Promise<T> {
  const response = await ollama.chat({
    model: MODEL,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: prompt },
    ],
    format: "json",
    options: {
      temperature: 0.7,
      num_predict: 2048,
    },
  });

  return JSON.parse(response.message.content) as T;
}

export async function* streamGenerate(
  prompt: string,
  systemPrompt: string
): AsyncGenerator<string> {
  const response = await ollama.chat({
    model: MODEL,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: prompt },
    ],
    format: "json",
    stream: true,
    options: {
      temperature: 0.7,
      num_predict: 4096,
    },
  });

  for await (const part of response) {
    yield part.message.content;
  }
}

export async function checkOllamaHealth(): Promise<boolean> {
  try {
    const models = await ollama.list();
    return models.models.some((m) => m.name.startsWith("llama3"));
  } catch {
    return false;
  }
}
