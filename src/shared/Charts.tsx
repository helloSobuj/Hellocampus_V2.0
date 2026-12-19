import { useDark } from "./theme";
import { useState } from "react";
import {
  Chart,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Filler,
  Tooltip,
  type ScriptableContext,
} from "chart.js";
import { Line, Doughnut } from "react-chartjs-2";
import { Heading, Icon, Tile, useLocale } from "./ui";
Chart.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Filler,
  Tooltip,
);
Chart.defaults.font.family =
  "'Plus Jakarta Sans Variable','Tiro Bangla',sans-serif";
Chart.defaults.color = "#617168";
Chart.defaults.plugins.tooltip.backgroundColor = "#1c2a22";
if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
  Chart.defaults.animation = false;
} else if (Chart.defaults.animation) {
  Chart.defaults.animation.duration = 350;
}

function fade(color: string) {
  return ({ chart }: ScriptableContext<"line">) => {
    const gradient = chart.ctx.createLinearGradient(0, 0, 0, chart.height);
    gradient.addColorStop(0, color + "4d");
    gradient.addColorStop(1, color + "00");
    return gradient;
  };
}
export const colors = {
  green: "#1e7a4f",
  blue: "#397dcb",
  violet: "#8970c7",
  amber: "#e6a13a",
};
type Tone = keyof typeof colors;
export function Metric({
  name,
  title,
  value,
  trend,
  tone,
  points,
  onClick,
}: {
  name: string;
  title: string;
  value: string;
  trend: string;
  tone: Tone;
  points: number[];
  onClick: () => void;
}) {
  const color = colors[tone];
  return (
    <button className="card metric" onClick={onClick}>
      <div className="flex items-center gap-3">
        <Tile name={name} tone={tone} />
        <span>{title}</span>
      </div>
      <strong>{value}</strong>
      <span className={"change " + (trend.startsWith("-") ? "rose" : "green")}>
        <Icon name={trend.startsWith("-") ? "trend-down" : "trend-up"} bold />
        {trend}
      </span>
      <span className="spark" aria-hidden>
        <Line
          data={{
            labels: points.map(String),
            datasets: [
              {
                data: points,
                pointRadius: 0,
                borderWidth: 2,
                borderColor: color,
                backgroundColor: fade(color),
                fill: true,
                tension: 0.38,
              },
            ],
          }}
          options={{
            maintainAspectRatio: false,
            scales: { x: { display: false }, y: { display: false } },
            events: [],
          }}
        />
      </span>
    </button>
  );
}
export function Trend({
  values,
  labels,
  details,
}: {
  values: number[];
  labels: string[];
  details: () => void;
}) {
  const { t, num, bn } = useLocale();
  const dark = useDark((state) => state.dark);
  const plotColor = dark ? "#81d4a6" : colors.green;
  const tickStyle = {
    color: dark ? "#a9beb0" : "#617168",
    font: { family: bn ? "Tiro Bangla" : "Plus Jakarta Sans Variable" },
  };
  const [compare, setCompare] = useState(true);
  const half = values.length / 2;
  const line = {
    borderWidth: 2.6,
    tension: 0.36,
    pointRadius: 3.8,
    pointHoverRadius: 6,
    pointBackgroundColor: dark ? "#1b2821" : "#fff",
    pointBorderWidth: 2,
  };
  const current = t("This period", "এই সময়");
  const previous = t("Previous period", "আগের সময়");
  return (
    <section className="card wide" id="trend">
      <Heading
        name="chart-line-up"
        title={t("Revenue overview", "আয়ের সারসংক্ষেপ")}
      >
        <button
          className="icon-action"
          onClick={details}
          aria-label={t("Revenue details", "আয়ের বিবরণ")}
        >
          <Icon name="arrows-out-simple" />
        </button>
      </Heading>
      <div className="legend">
        <span>
          <b />
          {current}
        </span>
        <button aria-pressed={compare} onClick={() => setCompare(!compare)}>
          <b />
          {previous}
        </button>
      </div>
      <div className="plot">
        <Line
          aria-label={t("Subscription revenue in taka", "টাকায় সাবস্ক্রিপশন আয়")}
          role="img"
          data={{
            labels: labels.slice(half),
            datasets: [
              {
                ...line,
                label: current,
                data: values.slice(half),
                borderColor: plotColor,
                backgroundColor: fade(plotColor),
                fill: true,
              },
              {
                ...line,
                label: previous,
                hidden: !compare,
                data: values.slice(0, half),
                borderColor: "#83a9db",
                borderDash: [6, 5],
                borderWidth: 2,
                pointRadius: 0,
              },
            ],
          }}
          options={{
            maintainAspectRatio: false,
            interaction: { mode: "index", intersect: false },
            plugins: {
              tooltip: {
                callbacks: {
                  label: (item) =>
                    item.dataset.label + " · ৳" + num(Number(item.raw)),
                },
              },
            },
            scales: {
              x: {
                grid: { display: false },
                border: { display: false },
                ticks: { ...tickStyle, maxRotation: 0, maxTicksLimit: 7 },
              },
              y: {
                beginAtZero: true,
                border: { display: false },
                grid: { color: dark ? "#34473c" : "#ebefea" },
                ticks: {
                  ...tickStyle,
                  maxTicksLimit: 6,
                  callback: (v) => "৳" + num(Number(v) / 1000) + "k",
                },
              },
            },
          }}
        />
      </div>
    </section>
  );
}
export function Distribution({
  items,
  select,
  title,
  label,
}: {
  items: { name: string; count: number }[];
  select: (i: number) => void;
  title: string;
  label: string;
}) {
  const { num } = useLocale();
  const dark = useDark((state) => state.dark);
  const palette = Object.values(colors);
  return (
    <section className="card narrow">
      <Heading title={title} name="chart-donut" tone="violet" />
      <div className="donut">
        <Doughnut
          aria-label={title}
          role="img"
          data={{
            labels: items.map((p) => p.name),
            datasets: [
              {
                data: items.map((p) => p.count),
                backgroundColor: palette,
                borderWidth: 3,
                borderColor: dark ? "#1b2821" : "#fff",
                borderRadius: 5,
                hoverOffset: 4,
              },
            ],
          }}
          options={{
            cutout: "74%",
            onClick: (_, hits) => {
              if (hits.length) select(hits[0].index);
            },
          }}
        />
        <div>
          <strong>{num(items.reduce((sum, i) => sum + i.count, 0))}</strong>
          {label}
        </div>
      </div>
      <div className="keys">
        {items.map((p, i) => (
          <button key={p.name} onClick={() => select(i)}>
            <span style={{ background: palette[i] }} />
            {p.name}
            <b>{num(p.count)}</b>
          </button>
        ))}
      </div>
    </section>
  );
}
