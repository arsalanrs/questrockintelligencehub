export default function UniversityLoading() {
  return (
    <div className="animate-pulse">
      <div className="mb-6 h-4 w-20 rounded-full bg-beige-dark/60" />
      <div className="h-9 w-3/4 max-w-md rounded-lg bg-beige-dark/70" />
      <div className="mt-3 h-4 w-full max-w-xl rounded bg-beige-dark/50" />
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="h-40 rounded-[18px] bg-white/80" />
        <div className="h-40 rounded-[18px] bg-white/80" />
      </div>
    </div>
  );
}
