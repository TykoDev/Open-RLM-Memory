import { useState } from "react";
import { Chart, CategoryScale, LinearScale, LineElement, PointElement, Tooltip, Filler } from "chart.js";
import { Line } from "react-chartjs-2";
import type { MemoryStats } from "@/types";

Chart.register(CategoryScale, LinearScale, LineElement, PointElement, Tooltip, Filler);

export default function Activity({ activity }: Pick<MemoryStats, "activity">) {
  const [range, setRange] = useState(14);
  const series = activity.slice(-range);
  const total = series.reduce((sum, day) => sum + day.count, 0);
  const labels = series.map(day => new Date(day.date).toLocaleDateString("en-US", {
    timeZone: "UTC", month: "short", day: "numeric",
  }));
  const ticks = { color: "#80889b", font: { size: 11, family: "Inter Variable" }, padding: 8 };
  return <section className="activity">
    <div className="between">
      <h2>Memory activity</h2>
      <div className="period" role="group" aria-label="Activity period">
        {[7, 14, 30].map(days =>
          <button key={days} aria-pressed={range === days} aria-label={`Last ${days} days`}
            onClick={() => setRange(days)}>{days}D</button>)}
      </div>
    </div>
    <div className="plot">
      {series.length ? <Line aria-label={series.map((day, i) => labels[i] + ": " + day.count).join(", ")} data={{
        labels,
        datasets: [{
          label: "Memories added", data: series.map(day => day.count),
          cubicInterpolationMode: "monotone", borderColor: "#7854f6", borderWidth: 2.5,
          pointRadius: series.map((_, i) => total && i === series.length - 1 ? 4 : 0), pointHoverRadius: 5, pointBackgroundColor: "#7854f6", fill: true,
          backgroundColor: ({ chart }) => {
            const gradient = chart.ctx.createLinearGradient(0, 0, 0, chart.height);
            gradient.addColorStop(0, "#8969ff52");
            gradient.addColorStop(1, "#8969ff00");
            return gradient;
          },
        }],
      }} options={{
        animation: false, maintainAspectRatio: false, interaction: { intersect: false, mode: "index" },
        scales: {
          x: { border: { display: false }, grid: { display: false }, ticks: {
            ...ticks, maxRotation: 0, autoSkip: false,
            callback(value) {
              const last = labels.length - 1;
              const intervals = Math.min(last, Math.max(1, Math.floor(this.chart.width / 80)), 7);
              if (!intervals) return labels[0];
              const index = Number(value);
              const nearest = Math.round(index * intervals / last);
              return Math.round(nearest * last / intervals) === index ? labels[index] : "";
            },
          } },
          y: { beginAtZero: true, suggestedMax: 4, border: { display: false, dash: [4, 4] },
            grid: { color: "#929bb536" }, ticks: { ...ticks, precision: 0, maxTicksLimit: 6 } },
        },
      }} /> : null}
      {!total && <span className="empty-chart">{series.length ? "No memories added in this period" : "Activity unavailable"}</span>}
    </div>
  </section>;
}
