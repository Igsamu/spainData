import {
  ResponsiveContainer,
  LineChart as ReLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Area,
  AreaChart,
} from "recharts";

function getDomain(data, key) {
  const values = data.map((item) => item[key]).filter((value) => Number.isFinite(value));
  if (!values.length) return [0, 1];
  const max = Math.max(...values);
  const roundedMax = Math.ceil(max / 10) * 10;
  return [0, Math.max(roundedMax, 1)];
}

function LineChart({
  data,
  xKey,
  yKey,
  color = "#60a5fa",
  label = "",
  tickEvery = 1,
  showArea = false,
}) {
  const ticks = data.map((d) => d[xKey]).filter((_, i) => i % tickEvery === 0);

  const chartProps = {
    data,
    margin: { top: 10, right: 12, left: 0, bottom: 0 },
  };

  const line = (
    <Line
      type="monotone"
      dataKey={yKey}
      stroke={color}
      strokeWidth={2.5}
      dot={false}
      name={label}
    />
  );

  return (
    <div className="h-72 w-full rounded-2xl bg-slate-950/40 p-2">
      <ResponsiveContainer width="100%" height="100%">
        {showArea ? (
          <AreaChart {...chartProps}>
            <defs>
              <linearGradient id={`gradient-${label}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.28} />
                <stop offset="100%" stopColor={color} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#1f2937" vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey={xKey} stroke="#94a3b8" tick={{ fontSize: 12 }} ticks={ticks} />
            <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} width={80} tickCount={6} domain={getDomain(data, yKey)} />
            <Tooltip contentStyle={{ backgroundColor: "#020617", border: "1px solid #1e293b", borderRadius: "10px" }} labelStyle={{ color: "#f8fafc" }} itemStyle={{ color }} />
            <Area type="monotone" dataKey={yKey} stroke={color} fill={`url(#gradient-${label})`} strokeWidth={2.5} />
            {line}
          </AreaChart>
        ) : (
          <ReLineChart {...chartProps}>
            <CartesianGrid stroke="#1f2937" vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey={xKey} stroke="#94a3b8" tick={{ fontSize: 12 }} ticks={ticks} />
            <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} width={80} tickCount={6} domain={getDomain(data, yKey)} />
            <Tooltip contentStyle={{ backgroundColor: "#020617", border: "1px solid #1e293b", borderRadius: "10px" }} labelStyle={{ color: "#f8fafc" }} itemStyle={{ color }} />
            {line}
          </ReLineChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}

export default LineChart;
