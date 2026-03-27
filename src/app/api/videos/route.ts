import { NextRequest, NextResponse } from "next/server";
import { fetchChannelVideos, computeInsights } from "@/lib/youtube";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const channelId = searchParams.get("channelId");

  if (!channelId) {
    return NextResponse.json(
      { error: "channelId parameter is required" },
      { status: 400 }
    );
  }

  try {
    const videos = await fetchChannelVideos(channelId, 50);
    const insights = computeInsights(videos);

    return NextResponse.json({ videos, insights });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "An unexpected error occurred";

    if (message.includes("quota")) {
      return NextResponse.json(
        { error: "API quota exceeded. Please try again tomorrow." },
        { status: 429 }
      );
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
