export function resolveImagePath(filename: string): string {
  return `/images/${filename}`;
}

export function getFallbackGradient(id: string): string {
  const isFood = id.startsWith("F");
  return isFood
    ? "bg-gradient-to-br from-orange-400 to-red-500"
    : "bg-gradient-to-br from-blue-400 to-teal-500";
}
