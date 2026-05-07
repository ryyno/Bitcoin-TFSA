export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-24">
      <div className="max-w-2xl w-full text-center space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full bg-orange-500/10 px-4 py-1.5 text-sm font-medium text-orange-400 ring-1 ring-orange-500/20">
          ₿ Bitcoin TFSA Calculator
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-zinc-50 sm:text-5xl">
          How much more could you keep?
        </h1>
        <p className="text-lg text-zinc-400 leading-relaxed">
          See the real dollar impact of holding Bitcoin inside a Canadian
          Tax-Free Savings Account versus a taxable account. Capital gains stay
          in your pocket — not the CRA&apos;s.
        </p>
        <div className="flex items-center justify-center gap-3 pt-4">
          <span className="rounded-full bg-zinc-800 px-4 py-2 text-sm text-zinc-400">
            Calculator coming soon
          </span>
        </div>
      </div>
    </main>
  );
}
