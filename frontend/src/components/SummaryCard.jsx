
import { formatCurrency } from "../utils/formatCurrency";

function SummaryCard({ title, amount, subtitle, isCurrency = true }) {
  return (
    <div className="summary-card">
      <p className="summary-title">{title}</p>

      <h2>
        {isCurrency
          ? formatCurrency(amount)
          : Number(amount || 0).toLocaleString("en-IN")}
      </h2>

      <p className="summary-subtitle">{subtitle}</p>
    </div>
  );
}

export default SummaryCard;