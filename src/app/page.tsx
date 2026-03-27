"use client";

import { useState } from "react";
import { ChannelSearch } from "@/components/channel-search";
import { useRouter } from "next/navigation";
import { BarChart3, TrendingUp, Zap, Eye } from "lucide-react";

const exampleChannels = [
  { name: "MKBHD", handle: "@mkbhd" },
  { name: "MrBeast", handle: "@MrBeast" },
  { name: "Veritasium", handle: "@veritasium" },
  { name: "Fireship", handle: "@Fireship" },
  { name: "Linus Tech Tips", handle: "@LinusTechTips" },
];

const features = [
  {
    icon: Eye,
    title: "Video Performance",
    desc: "See views, engagement, and velocity for every video",
  },
  {
    icon: TrendingUp,
    title: "Trending Detection",
    desc: "Instantly spot which videos are going viral",
  },
  {
    icon: Zap,
    title: "Instant Analysis",
    desc: "Paste a URL — get insights in seconds",
  },
];

export default function HomePage() {
  const router = useRouter();
  const [loadingHandle, setLoadingHandle] = useState<string | null>(null);
  const [exampleError, setExampleError] = useState("");

  async function handleExample(handle: string) {
    setLoadingHandle(handle);
    setExampleError("");
    try {
      const res = await fetch(`/api/channel?handle=${handle.replace("@", "")}`);
      const data = await res.json();
      if (data.id) {
        router.push(`/analyze/${data.id}`);
      } else {
        setExampleError("Could not load channel. Please try again.");
      }
    } catch {
      setExampleError("Something went wrong. Please try again.");
    } finally {
      setLoadingHandle(null);
    }
  }

  return (
    <main className="flex-1 flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 grid-bg" />
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-primary/5 blur-3xl animate-pulse-glow" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-primary/3 blur-3xl animate-pulse-glow" style={{ animationDelay: "1.5s" }} />

      <div className="relative z-10 w-full max-w-3xl mx-auto text-center px-4 sm:px-6 py-12">
        {/* Logo */}
        <div className="animate-fade-in-up flex items-center justify-center gap-2.5 mb-10">
          <div className="relative">
            <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
            <div className="relative bg-primary text-primary-foreground p-2.5 rounded-xl">
              <BarChart3 className="h-6 w-6" />
            </div>
          </div>
          <span className="text-xl font-bold text-foreground tracking-tight">VidMetrics</span>
        </div>

        {/* Headline */}
        <h1 className="animate-fade-in-up stagger-1 opacity-0 text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-4 leading-[1.1]">
          <span className="text-foreground">Analyze any</span>
          <br />
          <span className="gradient-text">YouTube channel</span>
          <br />
          <span className="text-foreground">instantly</span>
        </h1>

        <p className="animate-fade-in-up stagger-2 opacity-0 text-base sm:text-lg text-muted-foreground mb-10 max-w-xl mx-auto leading-relaxed">
          Paste a channel URL and see which videos are crushing it.
          Performance metrics, trending detection, and engagement insights — in seconds.
        </p>

        {/* Search bar with glow */}
        <div className="animate-fade-in-up stagger-3 opacity-0 relative mb-6">
          <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 via-primary/10 to-primary/20 rounded-2xl blur-lg" />
          <div className="relative">
            <ChannelSearch size="large" />
          </div>
        </div>

        {/* Example channels */}
        <div className="animate-fade-in-up stagger-4 opacity-0 flex flex-wrap items-center justify-center gap-2 mb-16">
          <span className="text-xs text-muted-foreground mr-1">Try:</span>
          {exampleChannels.map((ch) => (
            <button
              key={ch.handle}
              onClick={() => handleExample(ch.handle)}
              disabled={loadingHandle !== null}
              className="text-xs px-3.5 py-1.5 rounded-full border border-border bg-card hover:bg-primary/5 hover:border-primary/30 text-muted-foreground hover:text-primary transition-all duration-200 cursor-pointer disabled:opacity-50"
            >
              {loadingHandle === ch.handle ? (
                <span className="flex items-center gap-1.5">
                  <span className="h-3 w-3 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                  {ch.name}
                </span>
              ) : (
                ch.name
              )}
            </button>
          ))}
        </div>

        {exampleError && (
          <p className="animate-fade-in text-destructive text-xs font-medium mb-6">{exampleError}</p>
        )}

        {/* Feature cards */}
        <div className="animate-fade-in-up stagger-5 opacity-0 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={i}
                className="group p-5 rounded-2xl border border-border bg-card/50 hover:bg-card hover:border-primary/20 hover:shadow-lg transition-all duration-300"
              >
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary/15 transition-colors">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="text-sm font-semibold text-foreground mb-1">{f.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
