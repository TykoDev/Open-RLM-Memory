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
  const ticks = { color: "#8991a5", font: { size: 11, family: "Inter Variable" }, padding: 8 };
  return <section className="panel activity">
    <div className="between">
      <h2>Memory activity</h2>
      <select aria-label="Activity period" value={range} onChange={event => setRange(Number(event.target.value))}>
        {[7, 14, 30].map(days => <option key={days} value={days}>Last {days} days</option>)}
      </select>
    </div>
    <p><i />Memories added</p>
    <div className="plot">
      {series.length ? <Line aria-label={series.map((day, i) => labels[i] + ": " + day.count).join(", ")} data={{
        labels,
        datasets: [{
          label: "Memories added", data: series.map(day => day.count),
          cubicInterpolationMode: "monotone", borderColor: "#7854f6", borderWidth: 3,
          pointRadius: 0, pointHoverRadius: 5, pointBackgroundColor: "#7854f6", fill: true,
          backgroundColor: ({ chart }) => {
            const gradient = chart.ctx.createLinearGradient(0, 0, 0, chart.height);
            gradient.addColorStop(0, "#8969ff52");
            gradient.addColorStop(1, "#8969ff00");
            return gradient;
          },
        }],
      }} options={{
        maintainAspectRatio: false, interaction: { intersect: false, mode: "index" },
        scales: {
          x: { border: { display: false }, grid: { display: false }, ticks: { ...ticks, maxRotation: 0, maxTicksLimit: 7 } },
          y: { beginAtZero: true, suggestedMax: 4, border: { display: false, dash: [4, 4] },
            grid: { color: "#929bb536" }, ticks: { ...ticks, precision: 0, maxTicksLimit: 6 } },
        },
      }} /> : null}
      {!total && <span className="empty-chart">{series.length ? "No memories added in this period" : "Activity unavailable"}</span>}
    </div>
  </section>;
}
