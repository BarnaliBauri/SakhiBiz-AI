
import { useState } from "react";

const saleCategories = [
  "Clothing",
  "Jewellery",
  "Food & Snacks",
  "Handicrafts",
  "Beauty Services",
  "Tailoring",
  "Other Income",
];

const expenseCategories = [
  "Raw Materials",
  "Packaging",
  "Transportation",
  "Rent",
  "Electricity",
  "Marketing",
  "Equipment",
  "Staff / Labour",
  "Internet & Phone",
  "Other Expenses",
];

function createInitialForm(editing = null) {
  const today = new Date().toLocaleDateString("en-CA");

  const form = {
    sale_amount: "",
    sale_category: "",
    sale_custom_category: "",
    sale_description: "",

    expense_amount: "",
    expense_category: "",
    expense_custom_category: "",
    expense_description: "",

    payment_method: editing?.payment_method || "Cash",
    transaction_date: editing?.transaction_date || today,
  };

  if (editing) {
    const isSale = editing.transaction_type === "sale";
    const categories = isSale ? saleCategories : expenseCategories;
    const isCustom = !categories.includes(editing.category);

    if (isSale) {
      form.sale_amount = String(editing.amount);
      form.sale_category = isCustom ? "Other" : editing.category;
      form.sale_custom_category = isCustom ? editing.category : "";
      form.sale_description = editing.description || "";
    } else {
      form.expense_amount = String(editing.amount);
      form.expense_category = isCustom ? "Other" : editing.category;
      form.expense_custom_category = isCustom ? editing.category : "";
      form.expense_description = editing.description || "";
    }
  }

  return form;
}

function TransactionForm({ onSubmit, editing, onCancel }) {
  const [form, setForm] = useState(() => createInitialForm(editing));
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSuccessMessage("");
  }

  function getFinalCategory(category, customCategory) {
    return category === "Other"
      ? customCategory.trim()
      : category;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSuccessMessage("");

    const hasSale = form.sale_amount.trim() !== "";
    const hasExpense = form.expense_amount.trim() !== "";

    if (!hasSale && !hasExpense) {
      alert("Please enter an income or expense amount.");
      return;
    }

    // During editing, only update the original transaction type.
    if (editing) {
      const isSale = editing.transaction_type === "sale";

      if ((isSale && hasExpense) || (!isSale && hasSale)) {
        alert("When editing, please use the original transaction section.");
        return;
      }
    }

    const transactions = [];

    // Validate Sale / Income
    if (hasSale) {
      const amount = Number(form.sale_amount);
      const category = getFinalCategory(
        form.sale_category,
        form.sale_custom_category
      );

      if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid income amount.");
        return;
      }

      if (!category) {
        alert("Please select an income category.");
        return;
      }

      transactions.push({
        transaction_type: "sale",
        amount,
        category,
        description: form.sale_description.trim(),
        payment_method: form.payment_method,
        transaction_date: form.transaction_date,
      });
    }

    // Validate Expense
    if (hasExpense) {
      const amount = Number(form.expense_amount);
      const category = getFinalCategory(
        form.expense_category,
        form.expense_custom_category
      );

      if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid expense amount.");
        return;
      }

      if (!category) {
        alert("Please select an expense category.");
        return;
      }

      transactions.push({
        transaction_type: "expense",
        amount,
        category,
        description: form.expense_description.trim(),
        payment_method: form.payment_method,
        transaction_date: form.transaction_date,
      });
    }

    setSubmitting(true);

    try {
      if (editing) {
        await onSubmit(transactions[0]);
      } else {
        for (const transaction of transactions) {
          await onSubmit(transaction);
        }

        // Clear the form only after all saves succeed.
        setForm(createInitialForm());
        setSuccessMessage(
          "Transaction saved successfully! You can add another one."
        );
      }
    } catch (error) {
      // Keep entered data if saving fails.
      console.error("Transaction save failed:", error);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="transaction-form" onSubmit={handleSubmit}>
      <div className="form-title">
        <div>
          <p className="form-eyebrow">BUSINESS LEDGER</p>
          <h3>{editing ? "Edit transaction" : "Add transactions"}</h3>
          <p>Record your business income and expenses.</p>
        </div>

        <div className="form-icon">₹</div>
      </div>

      {/* SALE / INCOME */}
      <section className="ledger-entry income-entry">
        <div className="ledger-section-heading">
          <span className="ledger-arrow">↗</span>
          <div>
            <h4>Sale / Income</h4>
            <p>Where did your business income come from?</p>
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="sale_amount">Income Amount (₹)</label>
          <div className="amount-input-wrapper">
            <span className="currency-symbol">₹</span>
            <input
              id="sale_amount"
              type="number"
              name="sale_amount"
              min="0.01"
              step="0.01"
              placeholder="Enter income amount"
              value={form.sale_amount}
              onChange={handleChange}
              disabled={editing?.transaction_type === "expense"}
            />
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="sale_category">Income Category</label>
          <select
            id="sale_category"
            name="sale_category"
            value={form.sale_category}
            onChange={handleChange}
            disabled={editing?.transaction_type === "expense"}
          >
            <option value="">Select income category</option>
            {saleCategories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
            <option value="Other">Other</option>
          </select>
        </div>

        {form.sale_category === "Other" && (
          <div className="form-field">
            <label htmlFor="sale_custom_category">
              Specify Income Category
            </label>
            <input
              id="sale_custom_category"
              type="text"
              name="sale_custom_category"
              placeholder="e.g. Custom dress orders"
              value={form.sale_custom_category}
              onChange={handleChange}
              maxLength={100}
              disabled={editing?.transaction_type === "expense"}
            />
          </div>
        )}

        <div className="form-field">
          <label htmlFor="sale_description">Sale Details</label>
          <input
            id="sale_description"
            type="text"
            name="sale_description"
            placeholder="e.g. Sold 5 dresses"
            value={form.sale_description}
            onChange={handleChange}
            maxLength={500}
            disabled={editing?.transaction_type === "expense"}
          />
        </div>
      </section>

      {/* EXPENSE */}
      <section className="ledger-entry expense-entry">
        <div className="ledger-section-heading">
          <span className="ledger-arrow">↘</span>
          <div>
            <h4>Expense</h4>
            <p>Where did you spend your business money?</p>
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="expense_amount">Expense Amount (₹)</label>
          <div className="amount-input-wrapper">
            <span className="currency-symbol">₹</span>
            <input
              id="expense_amount"
              type="number"
              name="expense_amount"
              min="0.01"
              step="0.01"
              placeholder="Enter expense amount"
              value={form.expense_amount}
              onChange={handleChange}
              disabled={editing?.transaction_type === "sale"}
            />
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="expense_category">Expense Category</label>
          <select
            id="expense_category"
            name="expense_category"
            value={form.expense_category}
            onChange={handleChange}
            disabled={editing?.transaction_type === "sale"}
          >
            <option value="">Select expense category</option>
            {expenseCategories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
            <option value="Other">Other</option>
          </select>
        </div>

        {form.expense_category === "Other" && (
          <div className="form-field">
            <label htmlFor="expense_custom_category">
              Specify Expense Category
            </label>
            <input
              id="expense_custom_category"
              type="text"
              name="expense_custom_category"
              placeholder="e.g. Machine repair"
              value={form.expense_custom_category}
              onChange={handleChange}
              maxLength={100}
              disabled={editing?.transaction_type === "sale"}
            />
          </div>
        )}

        <div className="form-field">
          <label htmlFor="expense_description">Expense Details</label>
          <input
            id="expense_description"
            type="text"
            name="expense_description"
            placeholder="e.g. Purchased fabric and materials"
            value={form.expense_description}
            onChange={handleChange}
            maxLength={500}
            disabled={editing?.transaction_type === "sale"}
          />
        </div>
      </section>

      {/* PAYMENT AND DATE */}
      <div className="form-row">
        <div className="form-field">
          <label htmlFor="payment_method">Payment Method</label>
          <select
            id="payment_method"
            name="payment_method"
            value={form.payment_method}
            onChange={handleChange}
          >
            <option>Cash</option>
            <option>UPI</option>
            <option>Bank Transfer</option>
            <option>Other</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="transaction_date">Date</label>
          <input
            id="transaction_date"
            type="date"
            name="transaction_date"
            value={form.transaction_date}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      {/* SUCCESS MESSAGE */}
      {successMessage && (
        <div className="success-message" role="status">
          ✓ {successMessage}
        </div>
      )}

      {/* BUTTONS */}
      <div className="form-actions">
        <button
          type="submit"
          disabled={submitting}
          className="save-transaction-button"
        >
          {submitting
            ? "Saving..."
            : editing
              ? "Save changes"
              : "Save Transaction"}
        </button>

        {editing && (
          <button
            type="button"
            className="secondary-button"
            onClick={onCancel}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default TransactionForm;