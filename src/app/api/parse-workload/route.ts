import { NextResponse } from "next/server";
import { parseWorkloadLocally } from "@/lib/nlpParser";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { text?: string };
    const text = (body.text ?? "").trim();
    if (!text) {
      return NextResponse.json(
        { error: "Please provide a workload description." },
        { status: 400 }
      );
    }

    const hfKey = process.env.HUGGINGFACE_API_KEY;
    if (hfKey) {
      try {
        const response = await fetch(
          "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.3",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${hfKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              inputs: `Extract JSON fields {name, users, category, workloadType, storageGb, transferGb, requiresOsControl, mustStayOnCampus} from: "${text}". Return ONLY valid JSON.`,
              parameters: { max_new_tokens: 220, temperature: 0.1 },
            }),
          }
        );
        if (response.ok) {
          const data = (await response.json()) as { generated_text?: string }[];
          const raw = data?.[0]?.generated_text ?? "";
          const jsonMatch = raw.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            const base = parseWorkloadLocally(text);
            return NextResponse.json({
              workload: { ...base.workload, ...parsed },
              source: "huggingface",
              message: "Parsed with HuggingFace Inference API.",
            });
          }
        }
      } catch {
        // Fall through cleanly to local extractor
      }
    }

    return NextResponse.json(parseWorkloadLocally(text));
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to parse workload" },
      { status: 400 }
    );
  }
}
