
import { useEffect, useState } from "react";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { api } from "../services/api";

const COLORS = [
  "#80518a",
  "#d69ab5",
  "#9c83bd",
  "#e8b7a5",
  "#789b91",
  "#d5ae68",
  "#8b9dc3",
  "#a77b9b",
];

function formatCurrency(value) {
  return `₹${Number(value).toLocaleString("en-IN")}`;
}

function ExpenseCategoryChart() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadCategories() {
      try {
        const result = await api.getExpenseCategories();

        if (active) {
          setData(result);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err.message || "Unable to load expense categories."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    // Load immediately
    loadCategories();

    // Refresh every 30 seconds
    const refreshInterval = setInterval(() => {
      loadCategories();
    }, 30000);

    return () => {
      active = false;
      clearInterval(refreshInterval);
    };
  }, []);

  const totalExpenses = data.reduce(
    (total, item) => total + Number(item.amount),
    0
  );

  const chartData = data.map((item) => ({
    ...item,
    amount: Number(item.amount),
    percentage:
      totalExpenses > 0
        ? (Number(item.amount) / totalExpenses) * 100
        : 0,
  }));

  if (loading) {
    return (
      <section className="analytics-card">
        <p>Loading expense categories...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="analytics-card">
        <p className="chart-error">{error}</p>
      </section>
    );
  }

  return (
    <section className="analytics-card">

      <div className="analytics-card-heading">
        <h2>Expense Breakdown</h2>
        <p>Where your recorded business expenses go</p>
      </div>

      <div className="expense-total">
        <p>Total Recorded Expenses</p>
        <h2>{formatCurrency(totalExpenses)}</h2>
      </div>

      {chartData.length === 0 || totalExpenses <= 0 ? (
        <p className="chart-empty">
          No expense records available yet.
        </p>
      ) : (
        <>
          <div className="expense-chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="amount"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius={105}
                  innerRadius={60}
                  paddingAngle={3}
                >
                  {chartData.map((entry, index) => (
                    <Cell
                      key={entry.category}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>

                <Tooltip
                  formatter={(value, name) => [
                    formatCurrency(value),
                    name,
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="expense-category-list">
            {chartData.map((item, index) => (
              <div
                className="expense-category-item"
                key={item.category}
              >
                <div className="expense-category-info">
                  <span
                    className="expense-category-dot"
                    style={{
                      backgroundColor:
                        COLORS[index % COLORS.length],
                    }}
                  />

                  <span className="expense-category-name">
                    {item.category}
                  </span>
                </div>

                <div className="expense-category-values">
                  <strong>
                    {formatCurrency(item.amount)}
                  </strong>

                  <span>
                    {item.percentage.toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <p className="chart-update-info">
        <span className="live-indicator">●</span>
        Automatically refreshes every 30 seconds
      </p>

    </section>
  );
}

export default ExpenseCategoryChart;