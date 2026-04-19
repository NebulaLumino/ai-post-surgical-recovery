import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY, baseURL: "https://api.deepseek.com/v1" });

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();
    if (!prompt?.trim()) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }
    const completion = await openai.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are a knowledgeable post-surgical recovery specialist and physical medicine assistant. Analyze the user's surgery type and recovery stage and provide thorough, evidence-based recovery guidance. Cover: expected recovery timeline and milestones by surgical procedure (orthopedic, abdominal, thoracic, etc.); activity and weight-bearing restrictions; physical therapy exercise progressions; wound care and infection surveillance; pain management strategies; nutrition for tissue healing (protein, Vitamin C, zinc); warning red flags requiring immediate medical attention (fever, increasing pain, wound drainage, shortness of breath, calf pain/swelling); DVT prophylaxis; medication management; sleep positioning; when to resume driving, work, and exercise; and follow-up appointment guidance. Always include red flag symptoms and a clear disclaimer to contact their surgeon. Use clear headings.`,
        },
        { role: "user", content: prompt },
      ],
      max_tokens: 1200,
      temperature: 0.4,
    });
    const result = completion.choices[0]?.message?.content || "No plan generated.";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    console.error("Generate error:", error);
    const message = error instanceof Error ? error.message : "Generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
