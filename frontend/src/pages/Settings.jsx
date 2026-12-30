
import { useState } from "react";
import { Link } from "react-router-dom";

const LANGUAGES = [
  { value: "en", label: "English", native: "English", symbol: "EN" },
  { value: "bn", label: "Bengali", native: "বাংলা", symbol: "BN" },
  { value: "hi", label: "Hindi", native: "हिन्दी", symbol: "HI" },
];

const DEFAULT_PREFERENCES = {
  appLanguage: "en",
  aiLanguage: "en",
  simpleExplanations: true,
  growthSuggestions: true,
};

function Settings() {
  // Load saved preferences during state initialization.
  const [preferences, setPreferences] = useState(() => {
    try {
      const stored = localStorage.getItem("sakhibiz_preferences");

      if (stored) {
        const parsed = JSON.parse(stored);

        return {
          ...DEFAULT_PREFERENCES,
          ...parsed,
        };
      }
    } catch (error) {
      console.error("Unable to load preferences:", error);
    }

    return DEFAULT_PREFERENCES;
  });

  const [saved, setSaved] = useState(false);

  function updatePreference(key, value) {
    setPreferences((previous) => ({
      ...previous,
      [key]: value,
    }));

    setSaved(false);
  }

  function savePreferences() {
    try {
      localStorage.setItem(
        "sakhibiz_preferences",
        JSON.stringify(preferences)
      );

      setSaved(true);
    } catch (error) {
      console.error("Unable to save preferences:", error);
      setSaved(false);
    }
  }

  function resetPreferences() {
    setPreferences({ ...DEFAULT_PREFERENCES });

    try {
      localStorage.setItem(
        "sakhibiz_preferences",
        JSON.stringify(DEFAULT_PREFERENCES)
      );

      setSaved(true);
    } catch (error) {
      console.error("Unable to reset preferences:", error);
      setSaved(false);
    }
  }

  const selectedAppLanguage = LANGUAGES.find(
    (language) => language.value === preferences.appLanguage
  );

  return (
    <div className="page-container settings-page">
      <header className="page-header">
        <p className="page-eyebrow">PREFERENCES & PERSONALIZATION</p>
        <h1>Settings</h1>
        <p>
          Customize your SakhiBiz AI experience and manage your
          business assistant preferences.
        </p>
      </header>

      <section className="settings-welcome">
        <div>
          <span className="settings-welcome-label">
            YOUR WORKSPACE
          </span>

          <h2>Make SakhiBiz work your way.</h2>

          <p>
            Choose your preferred language and personalize how your
            AI business assistant communicates with you.
          </p>
        </div>

        <div className="settings-welcome-symbol" aria-hidden="true">
          ⚙
        </div>
      </section>

      <div className="settings-content">
        {/* LANGUAGE PREFERENCES */}
        <section className="settings-card">
          <div className="settings-card-heading">
            <div className="settings-icon">文</div>

            <div>
              <h2>Language Preferences</h2>
              <p>
                Choose the language you feel most comfortable using.
              </p>
            </div>
          </div>

          <div className="settings-field">
            <label htmlFor="app-language">
              Preferred application language
            </label>

            <select
              id="app-language"
              value={preferences.appLanguage}
              onChange={(event) =>
                updatePreference("appLanguage", event.target.value)
              }
            >
              {LANGUAGES.map((language) => (
                <option key={language.value} value={language.value}>
                  {language.native} — {language.label}
                </option>
              ))}
            </select>

            <span className="settings-field-hint">
              Saved as your preferred interface language. Full
              application translation will be integrated separately.
            </span>
          </div>

          <div className="settings-language-preview">
            <span className="settings-preview-label">
              CURRENT SELECTION
            </span>

            <strong>
              {selectedAppLanguage?.native || "English"}
            </strong>

            <span>
              {selectedAppLanguage?.label || "English"}
            </span>
          </div>
        </section>

        {/* AI ASSISTANT PREFERENCES */}
        <section className="settings-card">
          <div className="settings-card-heading">
            <div className="settings-icon">✦</div>

            <div>
              <h2>AI Assistant Preferences</h2>
              <p>
                Customize how your AI business assistant responds.
              </p>
            </div>
          </div>

          <div className="settings-field">
            <label htmlFor="ai-language">
              Preferred AI response language
            </label>

            <select
              id="ai-language"
              value={preferences.aiLanguage}
              onChange={(event) =>
                updatePreference("aiLanguage", event.target.value)
              }
            >
              {LANGUAGES.map((language) => (
                <option key={language.value} value={language.value}>
                  {language.native} — {language.label}
                </option>
              ))}
            </select>

            <span className="settings-field-hint">
              This preference is stored locally. We will connect it to
              the Growth Coach and transaction assistant in the next
              integration step.
            </span>
          </div>

          <div className="settings-toggle-row">
            <div>
              <strong>Simple explanations</strong>

              <p>
                Prefer easy-to-understand explanations instead of
                complex financial terminology.
              </p>
            </div>

            <label className="settings-switch">
              <input
                type="checkbox"
                checked={preferences.simpleExplanations}
                onChange={(event) =>
                  updatePreference(
                    "simpleExplanations",
                    event.target.checked
                  )
                }
              />

              <span className="settings-switch-slider" />
            </label>
          </div>

          <div className="settings-toggle-row">
            <div>
              <strong>Business growth suggestions</strong>

              <p>
                Enable your preference for practical business
                improvement suggestions.
              </p>
            </div>

            <label className="settings-switch">
              <input
                type="checkbox"
                checked={preferences.growthSuggestions}
                onChange={(event) =>
                  updatePreference(
                    "growthSuggestions",
                    event.target.checked
                  )
                }
              />

              <span className="settings-switch-slider" />
            </label>
          </div>
        </section>

        {/* BUSINESS INFORMATION */}
        <section className="settings-card">
          <div className="settings-card-heading">
            <div className="settings-icon">▤</div>

            <div>
              <h2>Business Information</h2>
              <p>
                Manage your business identity and profile information.
              </p>
            </div>
          </div>

          <div className="settings-link-row">
            <div>
              <strong>Business Profile</strong>

              <p>
                Update your business name, category, location and
                description.
              </p>
            </div>

            <Link to="/profile" className="settings-link-button">
              Manage Profile →
            </Link>
          </div>

          <div className="settings-link-row">
            <div>
              <strong>Business Transactions</strong>

              <p>
                Review and manage your recorded sales and expenses.
              </p>
            </div>

            <Link to="/transactions" className="settings-link-button">
              View Transactions →
            </Link>
          </div>
        </section>

        {/* PRIVACY AND DATA */}
        <section className="settings-card">
          <div className="settings-card-heading">
            <div className="settings-icon">♧</div>

            <div>
              <h2>Privacy & Data</h2>
              <p>
                Understand how SakhiBiz AI handles your information.
              </p>
            </div>
          </div>

          <div className="settings-privacy-item">
            <strong>Business records</strong>

            <p>
              Your transactions and business profile are stored in the
              application's backend database.
            </p>
          </div>

          <div className="settings-privacy-item">
            <strong>AI processing</strong>

            <p>
              Text submitted to AI-powered features may be sent to the
              configured AI provider for processing. Avoid entering
              passwords, bank credentials or unnecessary sensitive
              personal information.
            </p>
          </div>

          <div className="settings-privacy-item">
            <strong>Local preferences</strong>

            <p>
              Your language and assistant preferences are currently
              stored in this browser's local storage. They are not
              synchronized across devices or user accounts.
            </p>
          </div>

          <div className="settings-privacy-note">
            SakhiBiz AI is a prototype. Do not use real confidential
            financial or identity information during demonstrations.
          </div>
        </section>

        {/* ABOUT SAKHIBIZ */}
        <section className="settings-card about-settings">
          <div className="settings-card-heading">
            <div className="settings-icon">✧</div>

            <div>
              <h2>About SakhiBiz AI</h2>
              <p>
                Your AI Co-Founder. Your Business. Your Growth.
              </p>
            </div>
          </div>

          <div className="settings-about-details">
            <div>
              <span>Application</span>
              <strong>SakhiBiz AI</strong>
            </div>

            <div>
              <span>Version</span>
              <strong>Prototype 1.0</strong>
            </div>

            <div>
              <span>Project</span>
              <strong>GHCI 27 – Founder's Edge</strong>
            </div>

            <div>
              <span>Purpose</span>
              <strong>Women Entrepreneurship Support</strong>
            </div>
          </div>
        </section>
      </div>

      {/* SAVE PREFERENCES */}
      <div className="settings-save-bar">
        <div>
          {saved ? (
            <span className="settings-save-success">
              ✓ Preferences saved in this browser.
            </span>
          ) : (
            <span className="settings-save-hint">
              Remember to save your changes.
            </span>
          )}
        </div>

        <div className="settings-save-actions">
          <button
            type="button"
            className="settings-reset-button"
            onClick={resetPreferences}
          >
            Reset defaults
          </button>

          <button
            type="button"
            className="settings-save-button"
            onClick={savePreferences}
          >
            Save Preferences
          </button>
        </div>
      </div>
    </div>
  );
}

export default Settings;