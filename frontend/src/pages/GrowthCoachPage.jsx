
import GrowthCoach from "../components/GrowthCoach";

function GrowthCoachPage() {
  return (
    <div className="page-container">

      <header className="page-header">
        <p className="page-eyebrow">
          YOUR AI BUSINESS PARTNER
        </p>

        <h1>AI Growth Coach</h1>

        <p>
          Get practical, affordable business suggestions based on
          your recorded sales and expenses.
        </p>
      </header>

      <GrowthCoach />

    </div>
  );
}

export default GrowthCoachPage;