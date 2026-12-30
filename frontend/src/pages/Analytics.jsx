
import { useEffect, useState } from "react";

import SummaryCard from "../components/SummaryCard";
import MonthlyChart from "../components/MonthlyChart";
import ExpenseCategoryChart from "../components/ExpenseCategoryChart";
import { api } from "../services/api";

function Analytics() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadSummary() {
      try {
        const result = await api.getSummary();

        if (active) {
          setSummary(result);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err.message || "Unable to load analytics."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    // Load financial summary immediately
    loadSummary();

    // Refresh financial summary every 30 seconds
    const refreshInterval = setInterval(() => {
      loadSummary();
    }, 30000);

    return () => {
      active = false;
      clearInterval(refreshInterval);
    };
  }, []);

  return (
    <div className="page-container analytics-page">

      <header className="page-header">
        <p className="page-eyebrow">
          BUSINESS INTELLIGENCE
        </p>

        <h1>Analytics</h1>

        <p>
          Understand your sales, expenses and business performance
          through your recorded transactions.
        </p>
      </header>

      {error && (
        <div className="page-alert page-alert-error">
          {error}
        </div>
      )}

      <section className="analytics-overview">
        <div className="analytics-section-heading">
          <h2>Financial Overview</h2>
          <p>
            Your financial figures from saved transactions.
          </p>
        </div>

        {loading ? (
          <p>Loading financial overview...</p>
        ) : summary ? (
          <div className="summary-grid">

            <SummaryCard
              title="Total Sales"
              amount={summary.total_sales}
              subtitle="All recorded sales"
            />

            <SummaryCard
              title="Total Expenses"
              amount={summary.total_expenses}
              subtitle="All recorded expenses"
            />

            <SummaryCard
              title="Net Amount Before Other Costs"
              amount={summary.net_amount_before_other_costs}
              subtitle="Sales minus recorded expenses"
            />

            <SummaryCard
              title="Transactions"
              amount={summary.transaction_count}
              subtitle="Total records"
              isCurrency={false}
            />

          </div>
        ) : null}
      </section>

      <section className="analytics-charts-grid">

        <div className="analytics-monthly">
          <MonthlyChart />
        </div>

        <div className="analytics-expenses">
          <ExpenseCategoryChart />
        </div>

      </section>

      <footer className="dashboard-footer">
        These figures reflect saved transactions only.
        Net amount before other costs is not confirmed profit.
      </footer>

    </div>
  );
}

export default Analytics;