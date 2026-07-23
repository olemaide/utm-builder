import { NextResponse } from "next/server";
import { shortenWithIsGd } from "@/lib/shorten-server";

export async function POST(request: Request) {
  let url: unknown;
  try {
    const body = await request.json();
    url = body?.url;
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (typeof url !== "string" || !url.trim()) {
    return NextResponse.json(
      { error: "A valid URL is required" },
      { status: 400 }
    );
  }

  try {
    new URL(url);
  } catch {
    return NextResponse.json(
      { error: "A valid URL is required" },
      { status: 400 }
    );
  }

  try {
    const shortUrl = await shortenWithIsGd(url);
    return NextResponse.json({ shortUrl });
  } catch (err) {
    console.error("Shorten failed:", err);
    return NextResponse.json(
      { error: "Shortening service is unavailable right now. Try again later." },
      { status: 502 }
    );
  }
}
