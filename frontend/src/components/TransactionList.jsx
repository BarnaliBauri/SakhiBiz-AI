
import { useMemo, useState } from "react";
import { formatCurrency } from "../utils/formatCurrency";

function TransactionList({
  transactions,
  onEdit,
  onDelete,
  showFilters = false,
}) {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const filteredTransactions = useMemo(() => {
    const query = search.trim().toLowerCase();

    return transactions.filter((item) => {
      const matchesSearch =
        !query ||
        String(item.description || "").toLowerCase().includes(query) ||
        String(item.category || "").toLowerCase().includes(query) ||
        String(item.amount).includes(query);

      const matchesType =
        filterType === "all" ||
        item.transaction_type === filterType;

      const matchesStartDate =
        !startDate || item.transaction_date >= startDate;

      const matchesEndDate =
        !endDate || item.transaction_date <= endDate;

      return (
        matchesSearch &&
        matchesType &&
        matchesStartDate &&
        matchesEndDate
      );
    });
  }, [transactions, search, filterType, startDate, endDate]);

  function clearFilters() {
    setSearch("");
    setFilterType("all");
    setStartDate("");
    setEndDate("");
  }

  if (!transactions.length) {
    return (
      <div className="empty-state">
        <h3>No transactions yet</h3>
        <p>
          Start by recording your first sale or expense.
        </p>
      </div>
    );
  }

  return (
    <div className="transaction-ledger">
      {showFilters && (
        <div className="transaction-filter-panel">
          <div className="transaction-search-box">
            <span className="transaction-search-icon">⌕</span>

            <input
              type="search"
              placeholder="Search description, category or amount..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search transactions"
            />

            {search && (
              <button
                type="button"
                className="transaction-clear-search"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>

          <div className="transaction-filter-row">
            <div className="transaction-type-filters">
              {[
                { value: "all", label: "All transactions" },
                { value: "sale", label: "Sales" },
                { value: "expense", label: "Expenses" },
              ].map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  className={`transaction-filter-button ${
                    filterType === filter.value ? "active" : ""
                  }`}
                  onClick={() => setFilterType(filter.value)}
                  aria-pressed={filterType === filter.value}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="transaction-reset-button"
              onClick={clearFilters}
            >
              Reset filters
            </button>
          </div>

          <div className="transaction-date-filters">
            <div className="transaction-date-heading">
              <span>Custom date range</span>
              <span className="transaction-date-hint">
                Select start and end dates
              </span>
            </div>

            <div className="transaction-date-inputs">
              <label>
                <span>From</span>
                <input
                  type="date"
                  value={startDate}
                  max={endDate || undefined}
                  onChange={(event) =>
                    setStartDate(event.target.value)
                  }
                />
              </label>

              <label>
                <span>To</span>
                <input
                  type="date"
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(event) =>
                    setEndDate(event.target.value)
                  }
                />
              </label>
            </div>
          </div>

          <div className="transaction-results-info">
            Showing <strong>{filteredTransactions.length}</strong> of{" "}
            <strong>{transactions.length}</strong> transactions
          </div>
        </div>
      )}

      {filteredTransactions.length === 0 ? (
        <div className="empty-state transaction-no-results">
          <h3>No matching transactions</h3>
          <p>
            Try changing your search or adjusting the selected filters.
          </p>

          <button
            type="button"
            className="transaction-reset-button"
            onClick={clearFilters}
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="transaction-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Category</th>
                <th>Description</th>
                <th>Amount</th>
                <th>Sync status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredTransactions.map((item) => (
                <tr key={item.client_transaction_id || item.id}>
                  <td>{item.transaction_date}</td>

                  <td>
                    <span
                      className={`type-badge ${item.transaction_type}`}
                    >
                      {item.transaction_type === "sale"
                        ? "Sale"
                        : "Expense"}
                    </span>
                  </td>

                  <td>{item.category}</td>
                  <td>{item.description || "—"}</td>

                  <td className={item.transaction_type}>
                    {formatCurrency(item.amount)}
                  </td>

                  <td>
                    {item.is_pending ? (
                      <span
                        className={`type-badge ${
                          item.sync_status === "failed"
                            ? "expense"
                            : item.sync_status === "syncing"
                              ? "sale"
                              : "expense"
                        }`}
                        title={item.sync_error || ""}
                      >
                        {item.sync_status === "failed"
                          ? "Failed"
                          : item.sync_status === "syncing"
                            ? "Syncing"
                            : "Pending"}
                      </span>
                    ) : (
                      <span className="type-badge sale">
                        Synced
                      </span>
                    )}
                  </td>

                  <td>
                    <div className="table-actions">
                      <button
                        type="button"
                        className="small-button"
                        onClick={() => onEdit(item)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="small-button delete-button"
                        onClick={() => onDelete(item)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default TransactionList;