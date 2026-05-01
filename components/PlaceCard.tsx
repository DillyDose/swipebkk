"use client";

import { useState } from "react";
import { Quote } from "lucide-react";
import type { Recommendation } from "@/lib/types";
import { resolveImagePath, getFallbackGradient } from "@/lib/imageUtils";

export default function PlaceCard({
  place,
  isDiscovery = false,
}: {
  place: Recommendation;
  isDiscovery?: boolean;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden flex flex-col">
      <div className="relative">
        {imgError ? (
          <div
            className={`w-full ${getFallbackGradient(place.id)} flex items-center justify-center`}
            style={{ aspectRatio: "4/3" }}
          >
            <span className="text-white text-lg font-bold text-center px-4">{place.name}</span>
          </div>
        ) : (
          <img
            src={resolveImagePath(place.image_filename)}
            alt={place.name}
            className="w-full object-cover"
            style={{ aspectRatio: "4/3" }}
            onError={() => setImgError(true)}
          />
        )}
        {isDiscovery && (
          <span className="absolute top-2 right-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-semibold px-2 py-1 rounded-full shadow">
            ✨ Discovery
          </span>
        )}
      </div>

      <div className="p-4 flex flex-col gap-2 flex-1">
        <div>
          <h3 className="font-bold text-lg leading-tight text-gray-900">{place.name}</h3>
          <p className="text-gray-500 text-sm">{place.category}</p>
        </div>

        <div className="flex flex-wrap gap-1">
          {place.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="bg-orange-50 text-orange-700 text-xs px-2 py-0.5 rounded-full border border-orange-100"
            >
              {tag}
            </span>
          ))}
        </div>

        <p className="text-gray-600 text-sm italic flex gap-1 items-start mt-1">
          <Quote size={14} className="text-gray-400 mt-0.5 shrink-0" />
          {place.reason}
        </p>

        <a
          href={
            place.google_map_url ||
            `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.name + " Bangkok")}`
          }
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto inline-block text-center bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          Open in Maps
        </a>
      </div>
    </div>
  );
}
