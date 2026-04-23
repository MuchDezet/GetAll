import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { image } = await req.json();
    const apiKey = process.env.GOOGLE_AI_API_KEY;

    if (!image) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }

    if (!apiKey) {
      return NextResponse.json({ error: "API Key missing in .env.local" }, { status: 500 });
    }

    const base64Data = image.split(",")[1];
    if (!base64Data) {
        return NextResponse.json({ error: "Invalid image format" }, { status: 400 });
    }

    const apiUrl = `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: "Describe this product in exactly 3 keywords. Be very specific (e.g., 'pink leather sneakers'). Output only the keywords separated by space." },
            {
              inline_data: {
                mime_type: "image/jpeg",
                data: base64Data
              }
            }
          ]
        }]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("AI Vision Raw Error:", data);
      throw new Error(data.error?.message || "Vision API Error");
    }

    const keywords = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "unknown product";
    return NextResponse.json({ keywords });

  } catch (error: any) {
    console.error("AI Vision Error:", error);
    return NextResponse.json({ 
      error: "Failed to analyze image",
      details: error.message 
    }, { status: 500 });
  }
}
