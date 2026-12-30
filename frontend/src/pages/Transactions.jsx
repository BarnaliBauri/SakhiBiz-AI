
import { useCallback, useEffect, useState } from "react";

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
      setError(
        err.message || "Unable to load server transactions."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshAll = useCallback(async () => {
    await Promise.all([
      loadTransactions(),
      refreshPending(),
    ]);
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

      if (remaining.length === 0) {
        setMessage("All transactions are synchronized.");
      } else {
        setMessage(
          `${remaining.length} transaction(s) are still waiting to sync.`
        );
      }
    } catch (err) {
      setError(err.message || "Unable to synchronize transactions.");
    } finally {
      setSyncing(false);
    }
  }, [refreshAll]);

  useEffect(() => {
    let active = true;

    Promise.resolve().then(() => {
      if (active) {
        return refreshAll();
      }
    });

    const handleOnline = async () => {
      setOnline(true);

      if (active) {
        await retrySync();
      }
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
    // Generate the ID once and preserve it across retries.
    const payload = {
      ...data,
      client_transaction_id:
        data.client_transaction_id || crypto.randomUUID(),
    };

    if (!navigator.onLine) {
      await queueTransaction(payload);
      setMessage(
        "Saved on this device. It will sync when you're online."
      );
      await refreshAll();
      return;
    }

    try {
      await api.addTransaction(payload);
      setMessage("Transaction saved successfully.");
    } catch (err) {
      // Queue only network failures, not validation or authentication errors.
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
        await updatePendingTransaction(
          editing.client_transaction_id,
          {
            ...data,
            client_transaction_id:
              editing.client_transaction_id,
          }
        );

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
    if (
      !window.confirm(
        "Are you sure you want to delete this transaction?"
      )
    ) {
      return;
    }

    try {
      setError("");
      setMessage("");

      if (item.local_id) {
        await deletePendingTransaction(
          item.client_transaction_id
        );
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
    String(b.transaction_date).localeCompare(
      String(a.transaction_date)
    )
  );

  const failedCount = pending.filter(
    (item) => item.sync_status === "failed"
  ).length;

  return (
    <div className="page-container transactions-page">
      <header className="page-header">
        <p className="page-eyebrow">BUSINESS WORKSPACE</p>

        <h1>Transactions</h1>

        <p>
          Record your business sales and expenses. Use SakhiBiz AI
          to understand transactions from everyday language.
        </p>
      </header>

      <div className="page-alert" role="status">
        {online ? "🟢 Online" : "🟠 Offline"} ·{" "}
        {pending.length} transaction(s) waiting to sync

        {pending.length > 0 && online && (
          <button
            type="button"
            onClick={retrySync}
            disabled={syncing}
          >
            {syncing
              ? "Syncing..."
              : failedCount > 0
                ? "Retry sync"
                : "Sync now"}
          </button>
        )}
      </div>

      {failedCount > 0 && (
        <div className="page-alert page-alert-error">
          {failedCount} transaction(s) could not sync.
          Your locally saved records are still available.
        </div>
      )}

      {error && (
        <div className="page-alert page-alert-error">
          {error}
        </div>
      )}

      {message && (
        <div className="page-alert page-alert-success">
          {message}
        </div>
      )}

      {saving && (
        <div className="page-alert">
          Saving your transaction...
        </div>
      )}

      <section className="transactions-ai-section">
        <AITransactionAssistant onSave={handleAISave} />
      </section>

      <section className="transactions-form-section">
        <div className="page-section-heading">
          <h2>
            {editing
              ? "Edit Transaction"
              : "Add Transaction Manually"}
          </h2>

          <p>
            Enter a sale or expense using the form below.
          </p>
        </div>

        <TransactionForm
          key={editing?.id ?? "new"}
          onSubmit={handleSubmit}
          editing={editing}
          onCancel={() => setEditing(null)}
        />
      </section>

      <section className="transactions-history-section">
        <div className="page-section-heading">
          <h2>Transaction History</h2>
          <p>Your recorded business transactions.</p>
        </div>

        {loading ? (
          <p>Loading transactions...</p>
        ) : (
          <TransactionList
            transactions={displayedTransactions}
            onEdit={setEditing}
            onDelete={handleDelete}
            showFilters
          />
        )}
      </section>
    </div>
  );
}

export default Transactions;