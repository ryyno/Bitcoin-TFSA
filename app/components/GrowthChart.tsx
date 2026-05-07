'use client';

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import type { YearlyDataPoint } from '../../lib/calculator';

function shortCad(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
  return `$${value.toFixed(0)}`;
}

const cadFmt = new Intl.NumberFormat('en-CA', {
  style: 'currency',
  currency: 'CAD',
  maximumFractionDigits: 0,
});

interface Props {
  data: YearlyDataPoint[];
}

export default function GrowthChart({ data }: Props) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 16 }}>
          <defs>
            <linearGradient id="grad-tfsa" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f97316" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="grad-nontfsa" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#71717a" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#71717a" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
          <XAxis
            dataKey="year"
            tick={{ fill: '#71717a', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            label={{ value: 'Year', position: 'insideBottom', offset: -8, fill: '#52525b', fontSize: 11 }}
          />
          <YAxis
            tickFormatter={shortCad}
            tick={{ fill: '#71717a', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={60}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#18181b',
              border: '1px solid #3f3f46',
              borderRadius: 8,
              fontSize: 12,
            }}
            labelStyle={{ color: '#a1a1aa', marginBottom: 4 }}
            labelFormatter={(label) => `Year ${label}`}
            formatter={(value, name) => [typeof value === 'number' ? cadFmt.format(value) : String(value), String(name)]}
          />
          <Legend
            wrapperStyle={{ fontSize: 12, color: '#a1a1aa', paddingTop: 8 }}
          />
          <Area
            type="monotone"
            dataKey="tfsaValue"
            name="TFSA (tax-free)"
            stroke="#f97316"
            strokeWidth={2}
            fill="url(#grad-tfsa)"
            dot={false}
            activeDot={{ r: 4, fill: '#f97316' }}
          />
          <Area
            type="monotone"
            dataKey="nonTfsaValue"
            name="Non-TFSA (taxable)"
            stroke="#71717a"
            strokeWidth={2}
            fill="url(#grad-nontfsa)"
            dot={false}
            activeDot={{ r: 4, fill: '#71717a' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
