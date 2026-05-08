import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatChartTime, formatSpeed } from "../utils/formatters";

export default function SpeedChart({ speedHistory }) {
  const chartData = speedHistory.map((entry) => ({
    label: formatChartTime(entry.timestamp),
    speedKmh: Math.round(entry.speedKmh),
  }));

  return (
    <section className="panel p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Speed Chart</p>
          <h2 className="mt-2 text-2xl text-white">Orbital velocity trend</h2>
        </div>
        <span className="chip text-xs text-slate-200">
          {speedHistory.length}/30 measurements
        </span>
      </div>

      {chartData.length < 2 ? (
        <div className="mt-6 flex h-[320px] items-center justify-center rounded-[28px] border border-dashed border-white/10 bg-white/5 text-center text-sm text-slate-400">
          Waiting for enough ISS samples to calculate the speed trend.
        </div>
      ) : (
        <div className="mt-6 h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid stroke="rgba(148, 163, 184, 0.16)" strokeDasharray="4 4" />
              <XAxis
                dataKey="label"
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={84}
                tickFormatter={(value) => `${Math.round(value / 1000)}k`}
              />
              <Tooltip
                contentStyle={{
                  background: "rgba(8, 17, 31, 0.94)",
                  borderRadius: "18px",
                  border: "1px solid rgba(255,255,255,0.08)",
                  color: "#ffffff",
                }}
                formatter={(value) => formatSpeed(value)}
              />
              <Line
                type="monotone"
                dataKey="speedKmh"
                stroke="#47a8ff"
                strokeWidth={3}
                dot={false}
                activeDot={{ r: 5, fill: "#ff8d5a", stroke: "#ffffff", strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
