
import { useState, useRef, useEffect } from "react";
import { api } from "../services/api";

const LANGUAGE_OPTIONS = [
  { value: "bn", speech: "bn-IN", label: "বাংলা" },
  { value: "hi", speech: "hi-IN", label: "हिन्दी" },
  { value: "en", speech: "en-IN", label: "English" },
];

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getSavedPreferences() {
  const defaults = {
    appLanguage: "en",
    aiLanguage: "en",
    simpleExplanations: true,
    growthSuggestions: true,
  };

  try {
    const stored = localStorage.getItem("sakhibiz_preferences");
    return stored ? { ...defaults, ...JSON.parse(stored) } : defaults;
  } catch {
    return defaults;
  }
}

function AITransactionAssistant({ onSave }) {
  const [preferences, setPreferences] = useState(getSavedPreferences);
  const [text, setText] = useState("");
  const [transactions, setTransactions] = useState([]);
  const [needsClarification, setNeedsClarification] = useState(false);
  const [clarificationQuestion, setClarificationQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [speechLanguage, setSpeechLanguage] = useState(
    LANGUAGE_OPTIONS.find(
      (language) => language.value === preferences.aiLanguage
    )?.speech || "en-IN"
  );

  const [isListening, setIsListening] = useState(false);

  const recognitionRef = useRef(null);
  const inputRef = useRef(null);

  const selectedLanguage =
    LANGUAGE_OPTIONS.find((language) => language.speech === speechLanguage) ||
    LANGUAGE_OPTIONS[2];

  useEffect(() => {
    function loadUpdatedPreferences() {
      const updated = getSavedPreferences();
      setPreferences(updated);

      const language = LANGUAGE_OPTIONS.find(
        (item) => item.value === updated.aiLanguage
      );

      if (language) setSpeechLanguage(language.speech);
    }

    window.addEventListener("storage", loadUpdatedPreferences);

    return () => {
      window.removeEventListener("storage", loadUpdatedPreferences);
      recognitionRef.current?.abort();
    };
  }, []);

  async function handleUnderstand(inputText = text) {
    const messageText = inputText.trim();

    if (!messageText) {
      setError("Please describe your business transaction first.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");
    setTransactions([]);
    setNeedsClarification(false);
    setClarificationQuestion("");

    try {
      const result = await api.extractTransactionsWithAI(messageText, {
        language: selectedLanguage.value,
        simple_explanations: preferences.simpleExplanations,
      });

      setTransactions(
        result.transactions.map((item) => ({
          ...item,
          transaction_date: getTodayDate(),
          payment_method: item.payment_method || "",
        }))
      );

      setNeedsClarification(result.needs_clarification);
      setClarificationQuestion(result.clarification_question || "");

      if (result.needs_clarification) {
        setMessage("A little more information will help me get this right.");
      } else if (!result.transactions.length) {
        setMessage(
          "I couldn't identify a clear sale or expense. Try describing it another way."
        );
      }
    } catch (err) {
      setError(err.message || "Unable to understand your transaction.");
    } finally {
      setLoading(false);
    }
  }

  function startListening() {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError("Speech recognition is not supported. Please use Google Chrome.");
      return;
    }

    setError("");
    setMessage("");
    setText("");
    setTransactions([]);
    setNeedsClarification(false);
    setClarificationQuestion("");

    const recognition = new SpeechRecognition();
    recognition.lang = speechLanguage;
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript.trim();

      if (!transcript) {
        setError("No speech detected. Please try again.");
        return;
      }

      setText(transcript);
      handleUnderstand(transcript);
    };

    recognition.onerror = (event) => {
      if (event.error === "not-allowed") {
        setError("Microphone permission denied. Please allow microphone access.");
      } else if (event.error === "no-speech") {
        setError("No speech detected. Please try speaking again.");
      } else if (event.error === "network") {
        setError("Network error during speech recognition. Check your connection.");
      } else if (event.error !== "aborted") {
        setError(`Voice recognition error: ${event.error}`);
      }
    };

    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch {
      setIsListening(false);
      setError("Unable to start the microphone. Please try again.");
    }
  }

  function stopListening() {
    recognitionRef.current?.stop();
  }

  // FIX: Use a normal event-handler function name, not a Hook-like name.
  function handleSuggestion(suggestion) {
    setText(suggestion);
    setError("");
    setMessage("");
    setTransactions([]);
    setNeedsClarification(false);
    setClarificationQuestion("");
    inputRef.current?.focus();
  }

  function updateTransaction(index, field, value) {
    setTransactions((previous) =>
      previous.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    );
  }

  async function handleConfirm() {
    if (needsClarification || transactions.length === 0) return;

    for (const item of transactions) {
      if (
        !["sale", "expense"].includes(item.transaction_type) ||
        !Number.isFinite(Number(item.amount)) ||
        Number(item.amount) <= 0 ||
        !item.category.trim() ||
        !item.transaction_date
      ) {
        setError("Please check the transaction type, amount, category and date.");
        return;
      }
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      for (const item of transactions) {
        await onSave({
          transaction_type: item.transaction_type,
          amount: Number(item.amount),
          category: item.category.trim(),
          description: (item.description || "").trim(),
          transaction_date: item.transaction_date,
          payment_method: item.payment_method || null,
        });
      }

      setTransactions([]);
      setText("");
      setMessage("Your transactions have been saved successfully!");
    } catch (err) {
      setError(
        err.message ||
        "Unable to save all transactions. Check your transaction history before retrying."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="ai-assistant ai-gemini">

      <div className="ai-gemini-topbar">
        <div className="ai-brand">
          <div className="ai-brand-icon">
            <span>✦</span>
          </div>
          <div>
            <span className="ai-brand-name">SakhiBiz AI</span>
            <span className="ai-brand-caption">YOUR AI CO-FOUNDER</span>
          </div>
        </div>

        <span className="ai-online-status">
          <span className="ai-status-dot" />
          AI Assistant
        </span>
      </div>

      <div className="ai-gemini-welcome">
        <div className={`ai-orb ${isListening ? "is-listening" : ""} ${loading ? "is-thinking" : ""}`}>
          <div className="ai-orb-core">
            <span>✦</span>
          </div>
        </div>

        <p className="ai-welcome-eyebrow">YOUR BUSINESS, YOUR WAY</p>

        <h2>
          Hello! What are we
          <span> working on today?</span>
        </h2>

        <p className="ai-welcome-description">
          Tell me about your sales, expenses or business activities.
          Speak naturally in Bengali, Hindi or English. I'll help organise your records.
        </p>
      </div>

      <div className="ai-suggestions">
        <button
          type="button"
          className="ai-suggestion-card"
          onClick={() => handleSuggestion("I sold 5 dresses for ₹2,500 today.")}
          disabled={loading || saving}
        >
          <span className="ai-suggestion-icon sale-icon">↗</span>
          <span>
            <strong>Record a sale</strong>
            <small>Sold 5 dresses for ₹2,500</small>
          </span>
          <span className="ai-suggestion-arrow">→</span>
        </button>

        <button
          type="button"
          className="ai-suggestion-card"
          onClick={() => handleSuggestion("I spent ₹600 on raw materials today.")}
          disabled={loading || saving}
        >
          <span className="ai-suggestion-icon expense-icon">↙</span>
          <span>
            <strong>Record an expense</strong>
            <small>Spent ₹600 on materials</small>
          </span>
          <span className="ai-suggestion-arrow">→</span>
        </button>

        <button
          type="button"
          className="ai-suggestion-card"
          onClick={() =>
            handleSuggestion(
              "Today I sold 3 sarees for ₹4,500 and spent ₹800 on packaging."
            )
          }
          disabled={loading || saving}
        >
          <span className="ai-suggestion-icon mixed-icon">✧</span>
          <span>
            <strong>Multiple transactions</strong>
            <small>Record sales and expenses together</small>
          </span>
          <span className="ai-suggestion-arrow">→</span>
        </button>
      </div>

      <div className="ai-composer">
        <div className="ai-composer-label">
          <span>✦</span>
          <span>Message SakhiBiz</span>
        </div>

        <textarea
          ref={inputRef}
          id="ai-transaction-input"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setTransactions([]);
            setNeedsClarification(false);
            setClarificationQuestion("");
            setError("");
            setMessage("");
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              handleUnderstand(text);
            }
          }}
          placeholder="e.g. আজ ২৫০০ টাকার ৫টি জামা বিক্রি করেছি..."
          rows={3}
          maxLength={2000}
          disabled={loading || saving || isListening}
        />

        <div className="ai-composer-footer">
          <div className="ai-composer-tools">
            <label className="ai-language-control" htmlFor="speech-language">
              <span>文</span>
              <select
                id="speech-language"
                value={speechLanguage}
                onChange={(event) => setSpeechLanguage(event.target.value)}
                disabled={isListening || loading || saving}
              >
                {LANGUAGE_OPTIONS.map((language) => (
                  <option key={language.value} value={language.speech}>
                    {language.label}
                  </option>
                ))}
              </select>
              <span className="ai-select-chevron">⌄</span>
            </label>

            <button
              type="button"
              className={`ai-mic-button ${isListening ? "active" : ""}`}
              onClick={isListening ? stopListening : startListening}
              disabled={loading || saving}
              title={isListening ? "Stop listening" : "Speak your transaction"}
            >
              {isListening ? "■" : "🎙"}
              <span>{isListening ? "Stop" : "Speak"}</span>
            </button>
          </div>

          <button
            type="button"
            className="ai-send-button"
            onClick={() => handleUnderstand(text)}
            disabled={loading || saving || !text.trim() || isListening}
            aria-label="Understand transaction"
          >
            {loading ? <span className="ai-button-spinner" /> : "↑"}
          </button>
        </div>
      </div>

      <div className="ai-assistant-footnote">
        <span>✧</span>
        AI can make mistakes. Review every transaction before saving.
      </div>

      {(isListening || loading) && (
        <div className="ai-live-status">
          <span className="ai-live-indicator" />
          {isListening
            ? "Listening to your voice..."
            : "SakhiBiz is understanding your business update..."}
        </div>
      )}

      {error && <div className="ai-feedback ai-feedback-error">{error}</div>}
      {message && <div className="ai-feedback ai-feedback-success">{message}</div>}

      {clarificationQuestion && (
        <div className="ai-clarification">
          <span>✦</span>
          <div>
            <strong>One more thing...</strong>
            <p>{clarificationQuestion}</p>
          </div>
        </div>
      )}

      {transactions.length > 0 && (
        <div className="ai-review-section ai-review-modern">
          <div className="ai-review-heading">
            <div>
              <span className="ai-review-eyebrow">AI-GENERATED PREVIEW</span>
              <h3>Review your transactions</h3>
              <p>Check and edit the details before confirming.</p>
            </div>
            <span className="ai-review-count">
              {transactions.length} {transactions.length === 1 ? "record" : "records"}
            </span>
          </div>

          {transactions.map((item, index) => (
            <div className="ai-transaction-card" key={index}>
              <div className="ai-card-heading">
                <h4>Transaction {index + 1}</h4>
                <span className={`ai-type-tag ${item.transaction_type === "sale" ? "sale" : "expense"}`}>
                  {item.transaction_type === "sale" ? "↗ Sale" : "↙ Expense"}
                </span>
              </div>

              <label>Transaction type</label>
              <select
                value={item.transaction_type}
                onChange={(event) => updateTransaction(index, "transaction_type", event.target.value)}
                disabled={saving}
              >
                <option value="sale">Sale</option>
                <option value="expense">Expense</option>
              </select>

              <label>Amount (₹)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={item.amount}
                onChange={(event) => updateTransaction(index, "amount", event.target.value)}
                disabled={saving}
              />

              <label>Category</label>
              <input
                type="text"
                value={item.category}
                onChange={(event) => updateTransaction(index, "category", event.target.value)}
                disabled={saving}
              />

              <label>Description</label>
              <input
                type="text"
                value={item.description || ""}
                onChange={(event) => updateTransaction(index, "description", event.target.value)}
                disabled={saving}
              />

              <label>Transaction date</label>
              <input
                type="date"
                value={item.transaction_date}
                onChange={(event) => updateTransaction(index, "transaction_date", event.target.value)}
                disabled={saving}
              />

              <label>Payment method</label>
              <select
                value={item.payment_method || ""}
                onChange={(event) => updateTransaction(index, "payment_method", event.target.value)}
                disabled={saving}
              >
                <option value="">Not specified</option>
                <option value="cash">Cash</option>
                <option value="upi">UPI</option>
                <option value="bank_transfer">Bank transfer</option>
                <option value="card">Card</option>
                <option value="other">Other</option>
              </select>
            </div>
          ))}

          <div className="ai-confirm-footer">
            <p>Nothing is saved until you confirm.</p>
            <button
              type="button"
              className="ai-confirm-button"
              onClick={handleConfirm}
              disabled={saving || needsClarification}
            >
              {saving ? "Saving transactions..." : "✓  Confirm and Save"}
            </button>
          </div>
        </div>
      )}

    </section>
  );
}

export default AITransactionAssistant;