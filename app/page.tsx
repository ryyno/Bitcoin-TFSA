import { Suspense } from 'react';
import CalculatorForm from './components/CalculatorForm';

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center px-4 py-12 sm:px-6 sm:py-16">
      <div className="w-full max-w-3xl space-y-10">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-orange-500/10 px-4 py-1.5 text-sm font-medium text-orange-400 ring-1 ring-orange-500/20">
            ₿ Bitcoin TFSA Calculator
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-zinc-50 sm:text-5xl">
            How much more could you keep?
          </h1>
          <p className="text-base text-zinc-400 leading-relaxed">
            See the real dollar impact of holding Bitcoin inside a Canadian
            Tax-Free Savings Account versus a taxable account.
          </p>
        </div>

        {/* Calculator — Suspense required for useSearchParams prerendering */}
        <Suspense>
          <CalculatorForm />
        </Suspense>
      </div>
    </main>
  );
}
