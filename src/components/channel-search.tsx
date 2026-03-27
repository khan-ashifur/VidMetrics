"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Loader2, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { parseYouTubeUrl } from "@/lib/url-parser";

interface ChannelSearchProps {
  size?: "large" | "compact";
  className?: string;
}

export function ChannelSearch({ size = "large", className = "" }: ChannelSearchProps) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const parsed = parseYouTubeUrl(input);
    if (!parsed) {
      setError("Please enter a valid YouTube channel URL or @handle");
      return;
    }

    setLoading(true);

    try {
      const params = new URLSearchParams();
      if (parsed.type === "id") {
        params.set("id", parsed.value);
      } else if (parsed.type === "handle" || parsed.type === "custom") {
        params.set("handle", parsed.value.replace("@", ""));
      } else {
        params.set("username", parsed.value);
      }

      const res = await fetch(`/api/channel?${params}`);
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Channel not found");
        setLoading(false);
        return;
      }

      setLoading(false);
      router.push(`/analyze/${data.id}`);
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  const isLarge = size === "large";

  return (
    <form onSubmit={handleSubmit} className={className}>
      <div className={`relative ${isLarge ? "" : ""}`}>
        <div className={`relative flex items-center ${isLarge ? "bg-card border-2 border-border focus-within:border-primary/40 rounded-2xl shadow-sm focus-within:shadow-lg focus-within:shadow-primary/5" : "bg-card border border-border focus-within:border-primary/40 rounded-xl"} transition-all duration-300`}>
          <Search
            className={`absolute text-muted-foreground/50 ${
              isLarge ? "left-5 h-5 w-5" : "left-3 h-4 w-4"
            }`}
          />
          <Input
            type="text"
            placeholder={isLarge ? "Paste a YouTube channel URL or @handle..." : "Search channel..."}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setError("");
            }}
            className={`border-0 shadow-none focus-visible:ring-0 bg-transparent ${
              isLarge
                ? "pl-13 pr-32 h-14 text-base"
                : "pl-9 pr-20 h-9 text-sm"
            }`}
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className={`absolute right-2 bg-primary text-primary-foreground font-medium disabled:opacity-40 hover:bg-primary/90 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${
              isLarge
                ? "px-5 h-10 rounded-xl text-sm"
                : "px-3 h-7 rounded-lg text-xs"
            }`}
          >
            {loading ? (
              <Loader2 className={`animate-spin ${isLarge ? "h-4 w-4" : "h-3 w-3"}`} />
            ) : (
              <>
                Analyze
                <ArrowRight className={isLarge ? "h-4 w-4" : "h-3 w-3"} />
              </>
            )}
          </button>
        </div>
      </div>
      {error && (
        <p className="text-destructive text-xs mt-2.5 text-center font-medium">{error}</p>
      )}
    </form>
  );
}
