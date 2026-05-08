import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

const CATEGORY_COLORS = {
  science: "#47a8ff",
  technology: "#2ec38f",
  space: "#ff8d5a",
  world: "#f5b83d",
  business: "#ff6f61",
};

export default function NewsDistributionChart({
  distributionData,
  selectedCategory,
  onSelectCategory,
}) {
  const hasData = distributionData.some((entry) => entry.value > 0);

  return (
    <section className="panel p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="eyebrow">News Distribution</p>
          <h2 className="mt-2 text-2xl text-white">Coverage by category</h2>
        </div>
        <span className="chip text-slate-200">Click slices to filter</span>
      </div>

      {!hasData ? (
        <div className="mt-6 flex h-[320px] items-center justify-center rounded-[28px] border border-dashed border-white/10 bg-white/5 text-center text-sm text-slate-400">
          News category counts will appear after the article feed loads.
        </div>
      ) : (
        <div className="mt-6 h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={distributionData}
                dataKey="value"
                nameKey="label"
                innerRadius={58}
                outerRadius={92}
                paddingAngle={4}
                onClick={(entry) => onSelectCategory(entry.key)}
              >
                {distributionData.map((entry) => (
                  <Cell
                    key={entry.key}
                    fill={CATEGORY_COLORS[entry.key] || "#47a8ff"}
                    opacity={
                      selectedCategory === "all" || selectedCategory === entry.key
                        ? 1
                        : 0.35
                    }
                    stroke="rgba(255,255,255,0.22)"
                    strokeWidth={1.5}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: "rgba(8, 17, 31, 0.94)",
                  borderRadius: "18px",
                  border: "1px solid rgba(255,255,255,0.08)",
                  color: "#ffffff",
                }}
              />
              <Legend
                wrapperStyle={{
                  color: "#cbd5e1",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
