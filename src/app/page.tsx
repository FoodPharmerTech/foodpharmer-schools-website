// Temporary holding page until the full landing page is built (Phase 3).
export default function Home() {
  return (
    <main className="flex flex-1 flex-col justify-center bg-fp-black px-5 py-24 sm:px-12">
      <div className="mx-auto w-full max-w-5xl">
        <p className="flex items-center gap-3 text-sm font-semibold tracking-[0.12em] text-white/80 uppercase">
          <span aria-hidden className="h-1 w-6 rounded-full bg-fp-yellow" />
          Coming soon
        </p>
        <h1 className="mt-6 font-display text-5xl leading-[0.95] text-white uppercase sm:text-8xl">
          Food Pharmer
          <span className="block text-fp-yellow">Health in Schools</span>
        </h1>
        <p className="mt-2 -rotate-3 font-script text-4xl text-white sm:text-6xl">
          Pilot Programme
        </p>
        <p className="mt-8 max-w-xl text-lg text-white/80">
          A class by <strong className="text-white">Revant Himatsingka</strong>,
          The Label Man of India, that teaches every child to read a food label,
          run by your own educators.
        </p>
      </div>
    </main>
  );
}
