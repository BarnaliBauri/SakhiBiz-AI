
import { useEffect, useState } from "react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

import { api } from "../services/api";

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="custom-chart-tooltip">
      <strong>{label}</strong>

      {payload.map((item) => (
        <div key={item.dataKey}>
          <span
            className="tooltip-dot"
            style={{ background: item.color }}
          />
          <span>{item.name}: </span>
          <strong>{formatCurrency(item.value)}</strong>
        </div>
      ))}
    </div>
  );
}

function MonthlyChart() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadMonthlyData() {
      try {
        const result = await api.getMonthlyAnalytics();

        if (active) {
          setData(Array.isArray(result) ? result : []);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err.message || "Could not load monthly analytics."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadMonthlyData();

    const refreshInterval = setInterval(
      loadMonthlyData,
      30000
    );

    return () => {
      active = false;
      clearInterval(refreshInterval);
    };
  }, []);

  if (loading) {
    return (
      <div className="chart-loading">
        Loading business performance...
      </div>
    );
  }

  if (error) {
    return (
      <div className="chart-error" role="alert">
        {error}
      </div>
    );
  }

  const hasData = data.some(
    (item) =>
      Number(item.sales) > 0 ||
      Number(item.expenses) > 0
  );

  return (
    <section className="monthly-chart-card">
      <div className="chart-heading">
        <div>
          <h2>Business Performance</h2>
          <p>Monthly sales compared with expenses</p>
        </div>

        <span className="chart-period">
          Last 12 months
        </span>
      </div>

      {!hasData ? (
        <div className="chart-empty">
          <span>▥</span>
          <h3>No financial activity yet</h3>
          <p>
            Add sales or expenses to see your monthly
            business performance.
          </p>
        </div>
      ) : (
        <div className="chart-container chart-container-modern">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{
                top: 15,
                right: 12,
                left: 8,
                bottom: 5,
              }}
              barGap={8}
              barCategoryGap="25%"
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#eee7ee"
              />

              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#827985", fontSize: 11 }}
                tickMargin={10}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                width={75}
                tick={{ fill: "#827985", fontSize: 11 }}
                tickFormatter={(value) =>
                  `₹${Number(value).toLocaleString("en-IN")}`
                }
              />

              <Tooltip
                content={<CustomTooltip />}
                cursor={{ fill: "#f8f2f7" }}
              />

              <Legend
                verticalAlign="bottom"
                height={36}
                iconType="circle"
                wrapperStyle={{
                  fontSize: "11px",
                  color: "#827985",
                  paddingTop: "12px",
                }}
              />

              <Bar
                dataKey="sales"
                name="Sales"
                fill="#80518a"
                radius={[6, 6, 0, 0]}
                maxBarSize={38}
              />

              <Bar
                dataKey="expenses"
                name="Expenses"
                fill="#d69ab5"
                radius={[6, 6, 0, 0]}
                maxBarSize={38}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <p className="chart-update-info">
        <span className="live-indicator">●</span>
        Data refreshes automatically every 30 seconds
      </p>
    </section>
  );
}

export default MonthlyChart;