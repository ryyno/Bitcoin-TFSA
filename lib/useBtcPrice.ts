'use client';

import { useState, useEffect } from 'react';

const SESSION_KEY = 'btc_price_cad_v1';
const STALE_MS = 5 * 60 * 1000;
const COINGECKO_URL =
  'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=cad';

interface Cached {
  price: number;
  fetchedAt: number;
}

export interface BtcPriceState {
  price: number | null;
  loading: boolean;
  error: boolean;
}

function readCache(): number | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const { price, fetchedAt }: Cached = JSON.parse(raw);
    if (Date.now() - fetchedAt < STALE_MS) return price;
  } catch {
    // sessionStorage unavailable or malformed
  }
  return null;
}

function writeCache(price: number): void {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ price, fetchedAt: Date.now() }));
  } catch {
    // ignore storage errors
  }
}

export function useBtcPrice(): BtcPriceState {
  const [state, setState] = useState<BtcPriceState>({
    price: null,
    loading: true,
    error: false,
  });

  useEffect(() => {
    const cached = readCache();
    if (cached !== null) {
      setState({ price: cached, loading: false, error: false });
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const res = await fetch(COINGECKO_URL, {
          signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const price: unknown = data?.bitcoin?.cad;
        if (typeof price !== 'number') throw new Error('Unexpected shape');
        if (!cancelled) {
          writeCache(price);
          setState({ price, loading: false, error: false });
        }
      } catch {
        if (!cancelled) setState({ price: null, loading: false, error: true });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
