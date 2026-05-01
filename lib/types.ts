export type PlaceType = "Food" | "Attraction";

export interface Place {
  id: string;
  name: string;
  type: PlaceType;
  category: string;
  image_filename: string;
  description: string;
  tags: string[];
  google_map_url?: string;
}

export interface Recommendation extends Place {
  reason: string;
}

export interface RecommendResponse {
  persona: string;
  matched_neighborhood?: { name: string; reason: string } | null;
  top_picks: Recommendation[];
  discoveries: Recommendation[];
}
