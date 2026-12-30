import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import MonthlyChart from "../components/MonthlyChart";
import SummaryCard from "../components/SummaryCard";
import { api } from "../services/api";
import { useAuth } from "../context/useAuth";

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function getTimeGreeting(date) {
  const hour = date.getHours();

  if (hour >= 5 && hour < 12) return "GOOD MORNING";
  if (hour >= 12 && hour < 17) return "GOOD AFTERNOON";
  if (hour >= 17 && hour < 21) return "GOOD EVENING";

  return "GOOD NIGHT";
}

function Dashboard() {
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());

  const [summary, setSummary] = useState({
    total_sales: 0,
    total_expenses: 0,
    net_amount_before_other_costs: 0,
    transaction_count: 0,
  });

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  const displayName =
    user?.name ||
    user?.full_name ||
    user?.username ||
    [user?.first_name, user?.last_name].filter(Boolean).join(" ") ||
    user?.email?.split("@")[0] ||
    "there";

  const greeting = getTimeGreeting(currentTime);
  const profileInitial = displayName.trim().charAt(0).toUpperCase() || "S";

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const [summaryResult, transactionResult] = await Promise.all([
          api.getSummary(),
          api.getTransactions(),
        ]);

        if (!active) return;

        setSummary(summaryResult);

        const records = Array.isArray(transactionResult)
          ? transactionResult
          : transactionResult?.transactions || [];

        const sorted = [...records].sort(
          (a, b) => new Date(b.transaction_date) - new Date(a.transaction_date),
        );

        setTransactions(sorted.slice(0, 5));
        setError("");
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load your dashboard.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  const sales = Number(summary.total_sales || 0);
  const expenses = Number(summary.total_expenses || 0);
  const net = Number(summary.net_amount_before_other_costs || 0);

  const businessInsight =
    Number(summary.transaction_count || 0) === 0
      ? "Start by recording your first sale or expense. Your business insights will become more useful as you build your financial history."
      : expenses > sales
        ? "Your recorded expenses currently exceed your sales. Review your spending and continue recording sales to understand your business performance."
        : sales > expenses
          ? "Your recorded sales currently exceed your expenses. Keep tracking transactions to monitor how this changes over time."
          : "Your recorded sales and expenses are currently equal. Continue recording transactions to build a clearer picture of your business.";

  if (loading) {
    return (
      <div className="page-container dashboard-loading">
        <div className="loading-spinner" />
        <p>Preparing your business dashboard...</p>
      </div>
    );
  }

  return (
    <main className="page-container dashboard dashboard-modern">
      {/* Premium welcome panel */}
      <header className="dashboard-hero">
        <div className="dashboard-hero-content">
          <div className="dashboard-hero-brand">
            <span className="dashboard-brand-name">SAKHIBIZ AI</span>
            <span className="dashboard-brand-divider" />
            <span className="dashboard-brand-caption">
              YOUR AI BUSINESS PARTNER
            </span>
          </div>

          <p className="dashboard-hero-greeting">
            {greeting}, {displayName.toUpperCase()}
          </p>

          <h1>Your ideas deserve to grow.</h1>

          <p className="dashboard-hero-description">
            Welcome back. Let's make today count for your business.
          </p>

          <div className="dashboard-hero-bottom">
            <div>
              <span className="dashboard-hero-eyebrow">
                YOUR BUSINESS COMPANION
              </span>
              <h2>Think bigger. Grow smarter.</h2>
              <p>Voice-first · Multilingual · Built for you</p>
            </div>
          </div>
        </div>

        <div
          className="dashboard-hero-avatar"
          aria-label={`Profile initial ${profileInitial}`}
        >
          <span>{profileInitial}</span>
          <small>YOUR JOURNEY</small>
        </div>

        <div className="dashboard-hero-glow dashboard-hero-glow-one" />
        <div className="dashboard-hero-glow dashboard-hero-glow-two" />
      </header>

      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      {/* Business overview */}
      <section className="welcome-section">
        <div>
          <h2>Business Overview</h2>
          <p>
            Here's a snapshot of your business based on your recorded
            transactions.
          </p>
        </div>
      </section>

      {/* Summary cards */}
      <section className="summary-grid">
        <SummaryCard
          title="Total Sales"
          amount={sales}
          subtitle="All recorded sales"
        />

        <SummaryCard
          title="Total Expenses"
          amount={expenses}
          subtitle="All recorded expenses"
        />

        <SummaryCard
          title="Net Amount Before Other Costs"
          amount={net}
          subtitle="Sales minus recorded expenses"
        />

        <SummaryCard
          title="Transactions"
          amount={summary.transaction_count || 0}
          subtitle="Total records"
          isCurrency={false}
        />
      </section>

      {/* Business insight */}
      <section className="dashboard-insight">
        <div className="insight-icon">✧</div>

        <div className="insight-content">
          <p className="insight-label">YOUR BUSINESS SNAPSHOT</p>
          <h3>Understanding your business</h3>
          <p>{businessInsight}</p>
          <span>Based on your recorded financial data</span>
        </div>
      </section>

      {/* Monthly chart */}
      <section className="dashboard-chart-section">
        <div className="section-heading">
          <div>
            <h2>Business Performance</h2>
            <p>Explore your monthly sales and expenses.</p>
          </div>
        </div>

        <MonthlyChart />
      </section>
      {/* Recent transactions */}
      <section className="recent-transactions-section">
        <div className="recent-transactions-header-layout">
          <div className="recent-transactions-title">
            <h2>Recent Transactions</h2>
            <p>Your latest recorded business activity.</p>
          </div>

          <Link to="/transactions" className="view-transactions-link">
            View all transactions <span aria-hidden="true">→</span>
          </Link>
        </div>

        {transactions.length === 0 ? (
          <div className="recent-empty">
            <span>⇄</span>
            <h3>No transactions yet</h3>
            <p>
              Your recent sales and expenses will appear here after you record
              them.
            </p>
            <Link to="/transactions">Record your first transaction →</Link>
          </div>
        ) : (
          <div className="recent-transactions-list">
            {transactions.map((transaction) => {
              const isSale =
                String(transaction.transaction_type).toLowerCase() === "sale";

              return (
                <div className="recent-transaction-row" key={transaction.id}>
                  <div className="recent-transaction-icon">
                    {isSale ? "↗" : "↙"}
                  </div>

                  <div className="recent-transaction-details">
                    <h3>
                      {transaction.description ||
                        transaction.category ||
                        "Transaction"}
                    </h3>

                    <p>
                      {transaction.category || "Uncategorized"}
                      {" · "}
                      {transaction.transaction_date || ""}
                    </p>
                  </div>

                  <strong
                    className={
                      isSale ? "transaction-positive" : "transaction-negative"
                    }
                  >
                    {isSale ? "+" : "-"}
                    {formatCurrency(transaction.amount)}
                  </strong>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Dashboard footer */}
      <footer className="dashboard-footer">
        Financial totals are calculated from your saved records. They do not
        represent confirmed profit or tax figures.
      </footer>
    </main>
  );
}

export default Dashboard;
