import { NextRequest, NextResponse } from "next/server";
import { getGeminiClient } from "@/lib/gemini";

interface SummarizeRequestBody {
  title?: string;
  discipline?: string;
  notes?: string;
  tone?: "concise" | "academic" | "executive";
}

interface SummaryOutput {
  abstract: string;
  keyFindings: string[];
  openQuestions: string[];
  suggestedKeywords: string[];
  suggestedTitle: string;
}

const SUMMARY_SCHEMA = {
  type: "object",
  properties: {
    suggestedTitle: {
      type: "string",
      description: "A crisp, publication-grade title derived from the notes.",
    },
    abstract: {
      type: "string",
      description:
        "A cohesive 3-5 sentence research abstract summarizing objective, observations, and significance.",
    },
    keyFindings: {
      type: "array",
      items: { type: "string" },
      description: "3 to 5 concrete technical findings or takeaways.",
    },
    openQuestions: {
      type: "array",
      items: { type: "string" },
      description: "2 to 4 unresolved technical questions or next experimental checks.",
    },
    suggestedKeywords: {
      type: "array",
      items: { type: "string" },
      description: "4 to 6 lowercase technical keywords.",
    },
  },
  required: [
    "suggestedTitle",
    "abstract",
    "keyFindings",
    "openQuestions",
    "suggestedKeywords",
  ],
};

function getToneInstruction(tone: SummarizeRequestBody["tone"]): string {
  switch (tone) {
    case "academic":
      return "Write in formal peer-reviewed journal prose with precise technical terminology.";
    case "executive":
      return "Write in crisp, decision-oriented engineering brief prose emphasizing trade-offs and practical implications.";
    case "concise":
    default:
      return "Write in clear, direct, high-signal technical prose without filler.";
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as SummarizeRequestBody;
    const notes = typeof body.notes === "string" ? body.notes.trim() : "";
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const discipline =
      typeof body.discipline === "string" ? body.discipline.trim() : "General STEM";
    const tone = body.tone ?? "concise";

    if (notes.length < 20) {
      return NextResponse.json(
        {
          error:
            "Please provide at least 20 characters of technical notes to analyze.",
        },
        { status: 400 }
      );
    }

    if (notes.length > 20000) {
      return NextResponse.json(
        {
          error: "Notes exceed the 20,000 character limit for a single analysis.",
        },
        { status: 400 }
      );
    }

    const ai = getGeminiClient();

    const prompt = [
      `Discipline: ${discipline}`,
      title ? `Working Title: ${title}` : "",
      "Technical Notes:",
      notes,
    ]
      .filter(Boolean)
      .join("\n\n");

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input: prompt,
      system_instruction: `You are a technical research editor at a STEM institute. Analyze the supplied technical notes strictly using details present in the input (never fabricate measurements, citations, or claims not supported by the notes). Produce a structured JSON object containing suggestedTitle, abstract, keyFindings, openQuestions, and suggestedKeywords. ${getToneInstruction(
        tone
      )}`,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: SUMMARY_SCHEMA,
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      return NextResponse.json(
        { error: "The model returned an empty response. Please try again." },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(raw) as Partial<SummaryOutput>;

    const result: SummaryOutput = {
      suggestedTitle:
        typeof parsed.suggestedTitle === "string" && parsed.suggestedTitle.trim()
          ? parsed.suggestedTitle.trim()
          : title || "Untitled Research Synthesis",
      abstract:
        typeof parsed.abstract === "string" ? parsed.abstract.trim() : "",
      keyFindings: Array.isArray(parsed.keyFindings)
        ? parsed.keyFindings.map((x) => String(x).trim()).filter(Boolean)
        : [],
      openQuestions: Array.isArray(parsed.openQuestions)
        ? parsed.openQuestions.map((x) => String(x).trim()).filter(Boolean)
        : [],
      suggestedKeywords: Array.isArray(parsed.suggestedKeywords)
        ? parsed.suggestedKeywords
            .map((x) => String(x).trim().toLowerCase())
            .filter(Boolean)
        : [],
    };

    return NextResponse.json(result);
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to analyze technical notes.";
    const status = message.includes("GEMINI_API_KEY")
      ? 503
      : message.includes("429") || message.includes("RESOURCE_EXHAUSTED")
      ? 429
      : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
