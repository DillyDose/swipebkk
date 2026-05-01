"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { MapPin } from "lucide-react";
import type { Place, RecommendResponse } from "@/lib/types";
import PlaceCard from "@/components/PlaceCard";

export default function ResultPage() {
  const router = useRouter();
  const [result, setResult] = useState<RecommendResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchRecommendations = useCallback(async (liked: Place[]) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ liked }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.details || data.error || "API error");
      setResult(data as RecommendResponse);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const raw = sessionStorage.getItem("swipebkk_liked");
    if (!raw) { router.replace("/"); return; }
    const liked: Place[] = JSON.parse(raw);
    if (!liked.length) { router.replace("/"); return; }
    fetchRecommendations(liked);
  }, [router, fetchRecommendations]);

  const handleRetry = () => {
    const raw = sessionStorage.getItem("swipebkk_liked");
    if (!raw) return;
    fetchRecommendations(JSON.parse(raw));
  };

  const handleStartOver = () => {
    sessionStorage.removeItem("swipebkk_liked");
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-100 px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-extrabold text-orange-600 text-center mb-6">
          Your Bangkok Picks
        </h1>

        {loading && (
          <div className="flex flex-col items-center gap-4 py-20 text-gray-500">
            <div className="w-10 h-10 border-4 border-orange-300 border-t-orange-600 rounded-full animate-spin" />
            <p className="text-lg font-medium animate-pulse">AI is reading your vibe...</p>
          </div>
        )}

        {error && !loading && (
          <div className="flex flex-col items-center gap-4 py-20 text-center">
            <p className="text-gray-600 text-lg">Oops, our AI is napping. Please try again.</p>
            <p className="text-red-400 text-xs font-mono max-w-sm break-all">{error}</p>
            <button
              onClick={handleRetry}
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 rounded-full transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {result && !loading && (
          <>
            {/* Persona */}
            <div className="bg-white rounded-2xl shadow-md p-5 mb-6 flex gap-3 items-start">
              <span className="text-2xl">✨</span>
              <p className="text-gray-700 text-lg italic leading-relaxed">{result.persona}</p>
            </div>

            {/* Neighborhood match */}
            {result.matched_neighborhood?.name && (
              <div className="bg-gradient-to-r from-orange-100 to-amber-200 rounded-2xl shadow-md p-6 mb-8 flex gap-4 items-start">
                <MapPin size={32} className="text-orange-500 shrink-0 mt-1" />
                <div>
                  <p className="text-xs font-semibold text-orange-500 uppercase tracking-wide mb-1">
                    Your Bangkok Match
                  </p>
                  <h2 className="text-2xl font-extrabold text-gray-900 mb-1">
                    {result.matched_neighborhood.name}
                  </h2>
                  <p className="text-gray-600 italic text-sm">
                    {result.matched_neighborhood.reason}
                  </p>
                </div>
              </div>
            )}

            {/* Top Picks */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-800">Your Top 3 Picks 💖</h2>
              <p className="text-sm text-gray-500 mb-4">From the places you loved</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.top_picks.map((rec) => (
                  <PlaceCard key={rec.id} place={rec} isDiscovery={false} />
                ))}
              </div>
            </div>

            {/* Discoveries */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-800">You Might Also Love ✨</h2>
              <p className="text-sm text-gray-500 mb-4">Hidden gems matched to your vibe</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.discoveries.map((rec) => (
                  <PlaceCard key={rec.id} place={rec} isDiscovery={true} />
                ))}
              </div>
            </div>
          </>
        )}

        <div className="mt-4 flex justify-center">
          <button
            onClick={handleStartOver}
            className="text-gray-500 hover:text-orange-600 underline text-sm transition-colors"
          >
            Start Over
          </button>
        </div>
      </div>
    </div>
  );
}
