import { NextRequest, NextResponse } from "next/server";
import { resolveChannelId, fetchChannelData } from "@/lib/youtube";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const id = searchParams.get("id");
  const handle = searchParams.get("handle");
  const username = searchParams.get("username");

  try {
    let channelId: string | null = null;

    if (id) {
      channelId = id;
    } else if (handle) {
      channelId = await resolveChannelId("handle", handle);
    } else if (username) {
      channelId = await resolveChannelId("username", username);
    } else {
      return NextResponse.json(
        { error: "Please provide a channel id, handle, or username" },
        { status: 400 }
      );
    }

    if (!channelId) {
      return NextResponse.json(
        { error: "Channel not found. Please check the URL and try again." },
        { status: 404 }
      );
    }

    const channel = await fetchChannelData(channelId);
    return NextResponse.json(channel);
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
