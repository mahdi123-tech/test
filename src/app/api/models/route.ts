import { NextResponse } from "next/server";

const OLLAMA_URL = process.env.OLLAMA_URL || "http://localhost:11434";

export async function GET() {
  try {
    const response = await fetch(`${OLLAMA_URL}/api/tags`, {
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        {
          error: "Failed to fetch models from Ollama",
          models: [],
        },
        { status: 502 }
      );
    }

    const data = await response.json();
    const models = (data.models || []).map(
      (m: { name: string; size: number; modified_at: string }) => ({
        name: m.name,
        size: m.size,
        modified_at: m.modified_at,
      })
    );

    return NextResponse.json({ models });
  } catch (error) {
    console.error("Ollama connection error:", error);
    return NextResponse.json(
      {
        error:
          "Cannot connect to Ollama. Make sure Ollama is running (docker run -d -p 11434:11434 ollama/ollama).",
        models: [],
      },
      { status: 503 }
    );
  }
}
