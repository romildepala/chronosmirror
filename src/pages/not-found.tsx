export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center px-5 text-white text-center" style={{ backgroundColor: "var(--night)" }}>
      <p className="eyebrow mb-4" style={{ color: "var(--comet)" }}>404</p>
      <h1 className="text-4xl sm:text-5xl mb-6">This page doesn't exist</h1>
      <a href="/" className="rounded-full px-6 py-3 font-semibold text-white transition-colors" style={{ backgroundColor: "var(--nova)" }}>
        Back to Chronos Mirror
      </a>
    </div>
  );
}
