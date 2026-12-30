
import { useCallback, useEffect, useMemo, useState } from "react";

import AITransactionAssistant from "../components/AITransactionAssistant";
import TransactionForm from "../components/TransactionForm";
import TransactionList from "../components/TransactionList";
import { api } from "../services/api";

import {
  getPendingTransactions,
  queueTransaction,
  updatePendingTransaction,
  deletePendingTransaction,
  syncPendingTransactions,
} from "../services/offlineTransactions";

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState([]);
  const [online, setOnline] = useState(() => navigator.onLine);

  const refreshPending = useCallback(async () => {
    const records = await getPendingTransactions();
    setPending(records);
  }, []);

  const loadTransactions = useCallback(async () => {
    try {
      const data = await api.getTransactions();
      setTransactions(data);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load server transactions.");
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshAll = useCallback(async () => {
    await Promise.all([loadTransactions(), refreshPending()]);
  }, [loadTransactions, refreshPending]);

  const retrySync = useCallback(async () => {
    if (!navigator.onLine) {
      setMessage("You're offline. Transactions will sync when you're connected.");
      return;
    }

    setSyncing(true);
    setError("");
    setMessage("");

    try {
      await syncPendingTransactions();
      await refreshAll();

      const remaining = await getPendingTransactions();

      setMessage(
        remaining.length === 0
          ? "All transactions are synchronized."
          : `${remaining.length} transaction(s) are still waiting to sync.`
      );
    } catch (err) {
      setError(err.message || "Unable to synchronize transactions.");
    } finally {
      setSyncing(false);
    }
  }, [refreshAll]);

  useEffect(() => {
    let active = true;

    Promise.resolve().then(() => {
      if (active) return refreshAll();
    });

    const handleOnline = async () => {
      setOnline(true);
      if (active) await retrySync();
    };

    const handleOffline = () => {
      setOnline(false);
      setMessage("You're offline. New transactions will be saved on this device.");
    };

    const handleSync = () => {
      if (active) {
        refreshAll().catch((err) => {
          setError(err.message || "Unable to refresh transactions.");
        });
      }
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("sakhibiz-sync-updated", handleSync);
    window.addEventListener("sakhibiz-sync-complete", handleSync);

    return () => {
      active = false;
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("sakhibiz-sync-updated", handleSync);
      window.removeEventListener("sakhibiz-sync-complete", handleSync);
    };
  }, [refreshAll, retrySync]);

  async function saveTransaction(data) {
    const payload = {
      ...data,
      client_transaction_id:
        data.client_transaction_id || crypto.randomUUID(),
    };

    if (!navigator.onLine) {
      await queueTransaction(payload);
      setMessage("Saved on this device. It will sync when you're online.");
      await refreshAll();
      return;
    }

    try {
      await api.addTransaction(payload);
      setMessage("Transaction saved successfully.");
    } catch (err) {
      if (err instanceof TypeError) {
        await queueTransaction(payload);
        setMessage(
          "Connection interrupted. Your transaction is saved locally and will sync later."
        );
      } else {
        throw err;
      }
    }

    await refreshAll();
  }

  async function handleSubmit(data) {
    setSaving(true);
    setError("");
    setMessage("");

    try {
      if (editing?.local_id) {
        await updatePendingTransaction(editing.client_transaction_id, {
          ...data,
          client_transaction_id: editing.client_transaction_id,
        });

        setMessage("Offline transaction updated.");
        setEditing(null);
      } else if (editing) {
        if (!navigator.onLine) {
          throw new Error(
            "You are offline. Existing server transactions cannot be edited until you reconnect."
          );
        }

        await api.updateTransaction(editing.id, data);
        setMessage("Transaction updated successfully.");
        setEditing(null);
      } else {
        await saveTransaction(data);
      }

      await refreshAll();
    } catch (err) {
      setError(err.message || "Unable to save transaction.");
    } finally {
      setSaving(false);
    }
  }

  async function handleAISave(data) {
    try {
      await saveTransaction(data);
    } catch (err) {
      setError(err.message || "Unable to save AI transaction.");
      throw err;
    }
  }

  async function handleDelete(item) {
    if (!window.confirm("Are you sure you want to delete this transaction?")) {
      return;
    }

    try {
      setError("");
      setMessage("");

      if (item.local_id) {
        await deletePendingTransaction(item.client_transaction_id);
        setMessage("Offline transaction deleted.");
      } else {
        if (!navigator.onLine) {
          throw new Error(
            "You are offline. Reconnect to delete this saved server transaction."
          );
        }

        await api.deleteTransaction(item.id);
        setMessage("Transaction deleted successfully.");
      }

      await refreshAll();
    } catch (err) {
      setError(err.message || "Unable to delete transaction.");
    }
  }

  const displayedTransactions = [
    ...pending.map((item) => ({
      ...item,
      id: item.local_id,
      is_pending: true,
    })),
    ...transactions,
  ].sort((a, b) =>
    String(b.transaction_date).localeCompare(String(a.transaction_date))
  );

  const failedCount = pending.filter(
    (item) => item.sync_status === "failed"
  ).length;

  const summary = useMemo(() => {
    const all = displayedTransactions;

    const sales = all
      .filter((item) => item.transaction_type === "sale")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const expenses = all
      .filter((item) => item.transaction_type === "expense")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    return {
      sales,
      expenses,
      net: sales - expenses,
      count: all.length,
    };
  }, [displayedTransactions]);

  return (
    <div className="page-container transactions-page premium-transactions">
      <header className="transactions-hero">
        <div className="transactions-hero-copy">
          <div className="transactions-kicker">
            <span className="transactions-kicker-dot" />
            BUSINESS WORKSPACE
          </div>

          <h1>Transactions<span>.</span></h1>

          <p>
            Every sale tells a story. Every expense shapes your growth.
            Keep your business finances clear and organized with SakhiBiz AI.
          </p>
        </div>

        <div className="transactions-hero-side">
          <div className={`transactions-connection ${online ? "is-online" : "is-offline"}`}>
            <span className="connection-indicator" />
            <div>
              <strong>{online ? "You're online" : "You're offline"}</strong>
              <small>
                {pending.length === 0
                  ? "All transactions synchronized"
                  : `${pending.length} waiting to sync`}
              </small>
            </div>
          </div>

          {pending.length > 0 && online && (
            <button
              type="button"
              className="transactions-sync-button"
              onClick={retrySync}
              disabled={syncing}
            >
              {syncing ? "Synchronizing..." : failedCount > 0 ? "Retry sync" : "Sync now"}
            </button>
          )}
        </div>
      </header>

      <section className="transactions-summary-grid" aria-label="Financial summary">
        <article className="transactions-summary-card sales-card">
          <div className="summary-card-top">
            <span className="summary-card-label">TOTAL SALES</span>
            <span className="summary-card-icon">↗</span>
          </div>
          <strong>{formatCurrency(summary.sales)}</strong>
          <small>Recorded business income</small>
        </article>

        <article className="transactions-summary-card expense-card">
          <div className="summary-card-top">
            <span className="summary-card-label">TOTAL EXPENSES</span>
            <span className="summary-card-icon">↘</span>
          </div>
          <strong>{formatCurrency(summary.expenses)}</strong>
          <small>Recorded business spending</small>
        </article>

        <article className="transactions-summary-card net-card">
          <div className="summary-card-top">
            <span className="summary-card-label">NET AMOUNT</span>
            <span className="summary-card-icon">₹</span>
          </div>
          <strong>{formatCurrency(summary.net)}</strong>
          <small>Sales minus recorded expenses</small>
        </article>

        <article className="transactions-summary-card count-card">
          <div className="summary-card-top">
            <span className="summary-card-label">TRANSACTIONS</span>
            <span className="summary-card-icon">▤</span>
          </div>
          <strong>{summary.count}</strong>
          <small>Saved and pending records</small>
        </article>
      </section>

      {failedCount > 0 && (
        <div className="transactions-notice notice-error" role="alert">
          {failedCount} transaction(s) could not sync. Your locally saved records are still available.
        </div>
      )}

      {error && (
        <div className="transactions-notice notice-error" role="alert">
          {error}
        </div>
      )}

      {message && (
        <div className="transactions-notice notice-success" role="status">
          {message}
        </div>
      )}

      {saving && (
        <div className="transactions-notice notice-neutral" role="status">
          Saving your transaction...
        </div>
      )}

      <section className="transactions-ai-section premium-section">
        <div className="transactions-section-heading">
          <div>
            <span className="transactions-section-eyebrow">YOUR INTELLIGENT ASSISTANT</span>
            <h2>Let AI do the bookkeeping</h2>
            <p>Just describe what happened in your business. SakhiBiz understands.</p>
          </div>
          <span className="transactions-ai-badge">✦ AI POWERED</span>
        </div>

        <AITransactionAssistant onSave={handleAISave} />
      </section>

      <section className="transactions-form-section premium-section">
        <div className="transactions-section-heading">
          <div>
            <span className="transactions-section-eyebrow">QUICK ENTRY</span>
            <h2>{editing ? "Update transaction" : "Add manually"}</h2>
            <p>
              {editing
                ? "Make changes to your selected transaction."
                : "Prefer entering details yourself? Use the simple form below."}
            </p>
          </div>
          <span className="transactions-manual-badge">MANUAL ENTRY</span>
        </div>

        <div className="transactions-content-panel">
          <TransactionForm
            key={editing?.id ?? "new"}
            onSubmit={handleSubmit}
            editing={editing}
            onCancel={() => setEditing(null)}
          />
        </div>
      </section>

      <section className="transactions-history-section premium-section">
        <div className="transactions-section-heading">
          <div>
            <span className="transactions-section-eyebrow">YOUR BUSINESS RECORDS</span>
            <h2>Transaction history</h2>
            <p>Review, search and manage your recorded sales and expenses.</p>
          </div>
          <span className="transactions-record-count">
            {summary.count} RECORD{summary.count === 1 ? "" : "S"}
          </span>
        </div>

        <div className="transactions-content-panel history-panel">
          {loading ? (
            <div className="transactions-loading">
              <span className="transactions-loading-dot" />
              Loading your transactions...
            </div>
          ) : (
            <TransactionList
              transactions={displayedTransactions}
              onEdit={setEditing}
              onDelete={handleDelete}
              showFilters
            />
          )}
        </div>
      </section>

      <footer className="transactions-footer-note">
        <span>✦</span>
        Your business records, your decisions. SakhiBiz AI helps you understand your finances.
      </footer>
    </div>
  );
}

export default Transactions;