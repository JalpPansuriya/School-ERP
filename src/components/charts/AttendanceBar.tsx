import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { AttendancePoint } from '@/store/selectors';

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ payload?: AttendancePoint }>;
  label?: string;
}) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return (
    <div className="rounded-xl border border-ink-100 bg-white px-3 py-2 text-xs shadow-pop">
      <p className="font-bold text-ink-800">{label}</p>
      {point.hasData ? (
        <p className="mt-0.5 text-ink-500">
          <span className="font-semibold text-ink-800">{point.percent}%</span> present ·{' '}
          {point.present}/{point.total}
        </p>
      ) : (
        <p className="mt-0.5 text-ink-400">No attendance marked</p>
      )}
    </div>
  );
}

export function AttendanceBar({ data }: { data: AttendancePoint[] }) {
  return (
    <div className="h-[210px] w-full sm:h-[240px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 18, right: 8, left: 0, bottom: 0 }} barCategoryGap="28%">
          <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#EDEAF4" />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#667085', fontSize: 12, fontWeight: 500 }}
            dy={6}
          />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#98A2B3', fontSize: 11 }}
            tickFormatter={(value) => `${value}%`}
            width={44}
          />
          <Tooltip cursor={{ fill: 'rgba(124,58,237,0.05)' }} content={<ChartTooltip />} />
          <Bar dataKey="percent" radius={[7, 7, 0, 0]} maxBarSize={46}>
            {data.map((entry, index) => (
              <Cell
                key={entry.date}
                fill={entry.hasData ? (index % 2 === 0 ? '#A78BFA' : '#7C3AED') : '#E9E4F5'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
