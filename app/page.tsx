import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-100 flex flex-col items-center justify-center px-4">
      <main className="flex flex-col items-center text-center gap-6 max-w-md">
        <div className="text-6xl">🌆</div>
        <h1 className="text-5xl font-extrabold text-orange-600 tracking-tight">
          SwipeBKK
        </h1>
        <p className="text-lg text-gray-600 leading-relaxed">
          Discover Bangkok by what you love.{" "}
          <span className="font-medium text-gray-800">
            Swipe 5 times, get AI picks made for you.
          </span>
        </p>
        <Link
          href="/swipe"
          className="mt-4 bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-semibold text-lg px-8 py-4 rounded-full shadow-lg transition-colors"
        >
          Start Swiping →
        </Link>
      </main>
      <footer className="absolute bottom-6 text-sm text-gray-400">
        Hackathon MVP · Local Demo
      </footer>
    </div>
  );
}
