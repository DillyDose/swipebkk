"use client";

import { useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import TinderCard from "react-tinder-card";
import placesRaw from "@/data/places.json";
import type { Place } from "@/lib/types";
import { resolveImagePath, getFallbackGradient } from "@/lib/imageUtils";

const LIKE_TARGET = 5;
const MAX_SWIPES = 20;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildDeck(places: Place[]): Place[] {
  const food = shuffle(places.filter((p) => p.type === "Food"));
  const attraction = shuffle(places.filter((p) => p.type === "Attraction"));
  const deck: Place[] = [];
  const max = Math.max(food.length, attraction.length);
  for (let i = 0; i < max; i++) {
    if (i < food.length) deck.push(food[i]);
    if (i < attraction.length) deck.push(attraction[i]);
  }
  return deck.slice(0, MAX_SWIPES);
}

function CardImage({ place }: { place: Place }) {
  const [imgError, setImgError] = useState(false);
  if (imgError) {
    return (
      <div className={`w-full h-full ${getFallbackGradient(place.id)} flex items-center justify-center`}>
        <span className="text-white text-xl font-bold text-center px-4">{place.name}</span>
      </div>
    );
  }
  return (
    <img
      src={resolveImagePath(place.image_filename)}
      alt={place.name}
      className="w-full h-full object-cover"
      onError={() => setImgError(true)}
    />
  );
}

export default function SwipePage() {
  const router = useRouter();
  const [deck] = useState<Place[]>(() => buildDeck(placesRaw as Place[]));
  const [currentIndex, setCurrentIndex] = useState(deck.length - 1);
  const [liked, setLiked] = useState<Place[]>([]);
  const [totalSwiped, setTotalSwiped] = useState(0);
  // Use a ref so the navigate guard is never stale inside callbacks
  const navigatingRef = useRef(false);

  const childRefs = useRef(
    deck.map(() => ({
      current: null as {
        swipe: (dir: string) => Promise<void>;
        restoreCard: () => Promise<void>;
      } | null,
    }))
  ).current;

  const navigateToResult = useCallback(
    (likedPlaces: Place[]) => {
      if (navigatingRef.current) return;
      navigatingRef.current = true;
      sessionStorage.setItem("swipebkk_liked", JSON.stringify(likedPlaces));
      router.push("/result");
    },
    [router]
  );

  const onSwipe = useCallback(
    (direction: string, place: Place) => {
      setCurrentIndex((prev) => prev - 1);
      setTotalSwiped((prevTotal) => {
        const newTotal = prevTotal + 1;
        setLiked((prevLiked) => {
          const newLiked = direction === "right" ? [...prevLiked, place] : prevLiked;
          if (newLiked.length >= LIKE_TARGET || newTotal >= MAX_SWIPES) {
            setTimeout(() => navigateToResult(newLiked), 300);
          }
          return newLiked;
        });
        return newTotal;
      });
    },
    [navigateToResult]
  );

  const swipe = useCallback(
    async (dir: string) => {
      if (currentIndex < 0 || currentIndex >= deck.length) return;
      await childRefs[currentIndex]?.current?.swipe(dir);
    },
    [currentIndex, childRefs, deck.length]
  );

  const likedCount = liked.length;
  const progress = Math.min((likedCount / LIKE_TARGET) * 100, 100);
  const deckEmpty = currentIndex < 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-100 flex flex-col items-center px-4 py-6">
      <div className="w-full max-w-sm">
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-600">Liked: {likedCount}/{LIKE_TARGET}</span>
            <span className="text-sm text-gray-400">{totalSwiped}/{MAX_SWIPES} swiped</span>
          </div>
          <div className="w-full bg-orange-100 rounded-full h-1.5">
            <div
              className="bg-orange-500 h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="relative h-[480px] w-full flex items-center justify-center">
          {deckEmpty ? (
            <div className="text-center text-gray-500">
              <p className="text-lg font-medium">No more cards!</p>
              <p className="text-sm mt-1">Heading to your results...</p>
            </div>
          ) : (
            deck.map((place, index) => {
              // Hide already-swiped cards; keep up to 3 behind current for depth
              if (index > currentIndex) return null;
              return (
                <TinderCard
                  ref={childRefs[index] as never}
                  key={place.id}
                  onSwipe={(dir) => onSwipe(dir, place)}
                  preventSwipe={["up", "down"]}
                  className="absolute w-full"
                >
                  <div
                    className="relative w-full rounded-2xl shadow-xl overflow-hidden"
                    style={{ aspectRatio: "3/4" }}
                  >
                    <CardImage place={place} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <h2 className="text-white text-xl font-bold leading-tight">{place.name}</h2>
                      <p className="text-white/70 text-sm mt-0.5">{place.category}</p>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {place.tags.slice(0, 3).map((tag) => (
                          <span key={tag} className="bg-white/20 text-white text-xs px-2 py-0.5 rounded-full backdrop-blur-sm">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </TinderCard>
              );
            })
          )}
        </div>

        <div className="flex justify-center gap-8 mt-6">
          <button
            onClick={() => swipe("left")}
            disabled={deckEmpty}
            className="w-16 h-16 rounded-full bg-white shadow-lg flex items-center justify-center text-2xl border-2 border-red-200 hover:border-red-400 hover:bg-red-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="Skip"
          >
            ❌
          </button>
          <button
            onClick={() => swipe("right")}
            disabled={deckEmpty}
            className="w-16 h-16 rounded-full bg-white shadow-lg flex items-center justify-center text-2xl border-2 border-orange-200 hover:border-orange-400 hover:bg-orange-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="Like"
          >
            ❤️
          </button>
        </div>
      </div>
    </div>
  );
}
