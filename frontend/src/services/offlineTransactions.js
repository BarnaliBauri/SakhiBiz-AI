
const DB_NAME = "sakhibiz_offline";
const STORE_NAME = "pending_transactions";
const API_URL = "http://localhost:8001/api/transactions/";

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, {
          keyPath: "client_transaction_id",
        });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Resolves only after the IndexedDB transaction completes.
async function runStore(mode, operation) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, mode);
    const store = transaction.objectStore(STORE_NAME);

    let result;
    let operationError = null;

    try {
      operation(store, (value) => {
        result = value;
      });
    } catch (error) {
      operationError = error;
      transaction.abort();
    }

    transaction.oncomplete = () => {
      db.close();

      if (operationError) {
        reject(operationError);
      } else {
        resolve(result);
      }
    };

    transaction.onerror = () => {
      db.close();
      reject(operationError || transaction.error);
    };

    transaction.onabort = () => {
      db.close();
      reject(operationError || transaction.error || new Error("IndexedDB transaction aborted."));
    };
  });
}

export async function getPendingTransactions() {
  return runStore("readonly", (store, setResult) => {
    const request = store.getAll();

    request.onsuccess = () => {
      setResult(request.result || []);
    };
  });
}

export async function queueTransaction(data) {
  const record = {
    ...data,
    client_transaction_id:
      data.client_transaction_id || crypto.randomUUID(),
    local_id: data.local_id || `local-${crypto.randomUUID()}`,
    sync_status: "pending",
    sync_error: null,
    created_at: data.created_at || new Date().toISOString(),
  };

  await runStore("readwrite", (store, setResult) => {
    const request = store.put(record);
    request.onsuccess = () => setResult(record);
  });

  window.dispatchEvent(new Event("sakhibiz-sync-updated"));

  return record;
}

export async function updatePendingTransaction(clientId, data) {
  return runStore("readwrite", (store, setResult) => {
    const request = store.get(clientId);

    request.onsuccess = () => {
      if (!request.result) {
        setResult(null);
        return;
      }

      const updated = {
        ...request.result,
        ...data,
        client_transaction_id: clientId,
        sync_status: "pending",
        sync_error: null,
      };

      const updateRequest = store.put(updated);

      updateRequest.onsuccess = () => {
        setResult(updated);
      };
    };
  });
}

export async function deletePendingTransaction(clientId) {
  return runStore("readwrite", (store, setResult) => {
    const request = store.delete(clientId);

    request.onsuccess = () => {
      setResult(true);
    };
  });
}

async function updateSyncStatus(record, status, errorMessage = null) {
  return runStore("readwrite", (store, setResult) => {
    const request = store.get(record.client_transaction_id);

    request.onsuccess = () => {
      if (!request.result) {
        setResult(null);
        return;
      }

      const updated = {
        ...request.result,
        sync_status: status,
        sync_error: errorMessage,
      };

      const updateRequest = store.put(updated);

      updateRequest.onsuccess = () => {
        setResult(updated);
      };
    };
  });
}

export async function syncPendingTransactions() {
  if (!navigator.onLine) {
    return;
  }

  const records = await getPendingTransactions();

  for (const record of records) {
    try {
      await updateSyncStatus(record, "syncing");

      const response = await fetch(API_URL, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          transaction_type: record.transaction_type,
          amount: record.amount,
          category: record.category,
          description: record.description,
          payment_method: record.payment_method,
          transaction_date: record.transaction_date,
          client_transaction_id: record.client_transaction_id,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => null);

        throw new Error(
          errorBody?.detail || `Sync failed with status ${response.status}`
        );
      }

      const serverRecord = await response.json();

      await deletePendingTransaction(record.client_transaction_id);

      window.dispatchEvent(
        new CustomEvent("sakhibiz-sync-complete", {
          detail: serverRecord,
        })
      );
    } catch (error) {
      await updateSyncStatus(
        record,
        "failed",
        error.message || "Unable to synchronize transaction."
      );
    }
  }

  window.dispatchEvent(new Event("sakhibiz-sync-updated"));
}