
import { useState } from "react";
import { api } from "../services/api";

function Reports() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleGenerateReport() {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const pdfBlob =
        await api.downloadBusinessReadinessReport();

      const downloadUrl = window.URL.createObjectURL(pdfBlob);

      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = "SakhiBiz_Business_Readiness_Report.pdf";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(downloadUrl);

      setSuccess(
        "Your Business Readiness Report has been downloaded successfully."
      );
    } catch (err) {
      setError(
        err.message || "Unable to generate your report."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-container reports-page">

      <header className="page-header">
        <p className="page-eyebrow">
          BUSINESS DOCUMENTS
        </p>

        <h1>Business Reports</h1>

        <p>
          Generate professional reports using your saved
          business information and financial records.
        </p>
      </header>

      {error && (
        <div className="page-alert page-alert-error">
          {error}
        </div>
      )}

      {success && (
        <div className="report-success">
          <span>✓</span>
          {success}
        </div>
      )}

      <section className="report-hero">

        <div className="report-hero-content">
          <span className="report-icon">📊</span>

          <p className="page-eyebrow">
            SAKHIBIZ AI REPORT
          </p>

          <h2>Business Readiness Report</h2>

          <p>
            Get a clear picture of your business performance.
            Your report brings together your business profile,
            recorded sales, expenses and monthly performance.
          </p>

          <button
            className="report-generate-button"
            onClick={handleGenerateReport}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="report-spinner"></span>
                Generating Report...
              </>
            ) : (
              <>
                <span>↓</span>
                Generate & Download PDF
              </>
            )}
          </button>

          <p className="report-note">
            PDF format · Generated from your saved records
          </p>
        </div>

        <div className="report-preview">
          <div className="report-preview-header">
            <span>SAKHIBIZ AI</span>
            <span>BUSINESS REPORT</span>
          </div>

          <h3>Business Readiness Report</h3>

          <div className="report-preview-line"></div>

          <div className="report-preview-stat">
            <span>Total Sales</span>
            <strong>Financial Summary</strong>
          </div>

          <div className="report-preview-stat">
            <span>Expenses</span>
            <strong>Expense Breakdown</strong>
          </div>

          <div className="report-preview-stat">
            <span>Performance</span>
            <strong>Monthly Analysis</strong>
          </div>

          <div className="report-preview-footer">
            Your Business. Your Growth.
          </div>
        </div>

      </section>

      <section className="report-sections">
        <div className="analytics-section-heading">
          <h2>What's included in your report?</h2>
          <p>
            Important information about your business,
            organised in one document.
          </p>
        </div>

        <div className="report-feature-grid">

          <div className="report-feature-card">
            <span>🏢</span>
            <h3>Business Profile</h3>
            <p>
              Owner details, business name, category
              and location.
            </p>
          </div>

          <div className="report-feature-card">
            <span>💰</span>
            <h3>Financial Overview</h3>
            <p>
              Recorded sales, expenses and net amount
              before other costs.
            </p>
          </div>

          <div className="report-feature-card">
            <span>📈</span>
            <h3>Monthly Performance</h3>
            <p>
              Monthly comparison of recorded sales
              and expenses.
            </p>
          </div>

          <div className="report-feature-card">
            <span>🧾</span>
            <h3>Expense Breakdown</h3>
            <p>
              Category-wise spending and expense totals.
            </p>
          </div>

          <div className="report-feature-card">
            <span>💡</span>
            <h3>Business Observations</h3>
            <p>
              Basic observations based on your saved records.
            </p>
          </div>

          <div className="report-feature-card">
            <span>📋</span>
            <h3>Information Checklist</h3>
            <p>
              Understand which business details have
              been provided and which are missing.
            </p>
          </div>

        </div>
      </section>

      <footer className="dashboard-footer">
        This report is intended for business understanding
        and preparation. It is not a credit score, financial
        audit, loan approval or guarantee of funding.
      </footer>

    </div>
  );
}

export default Reports;