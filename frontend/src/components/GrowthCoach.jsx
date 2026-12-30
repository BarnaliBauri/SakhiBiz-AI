
import { useEffect, useRef, useState } from "react";
import { api } from "../services/api";

const LANGUAGES = [
  { value: "en", label: "English", speech: "en-IN" },
  { value: "bn", label: "বাংলা", speech: "bn-IN" },
  { value: "hi", label: "हिन्दी", speech: "hi-IN" },
];

const SUGGESTED_QUESTIONS = [
  "How can I increase my sales?",
  "How can I reduce my expenses?",
  "What should I focus on next?",
];

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;
}

function readPreferences() {
  try {
    return JSON.parse(
      localStorage.getItem("sakhibiz_preferences") || "{}"
    );
  } catch {
    return {};
  }
}

function parseAdvice(advice) {
  const sections = [];

  let current = {
    title: "Business Insights",
    content: [],
  };

  (advice || "").split("\n").forEach((line) => {
    const trimmed = line.trim();

    if (!trimmed) return;

    const heading = trimmed.match(/^#{1,4}\s+(.+)$/);

    if (heading) {
      if (current.content.length) {
        sections.push(current);
      }

      current = {
        title: heading[1].replace(/\*\*/g, ""),
        content: [],
      };

      return;
    }

    current.content.push(trimmed);
  });

  if (current.content.length) {
    sections.push(current);
  }

  return sections;
}

function cleanAdviceText(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1");
}

function getInsightIcon(title) {
  const value = title.toLowerCase();

  if (value.includes("sales")) return "↗";
  if (value.includes("expense")) return "₹";
  if (value.includes("growth")) return "✦";
  if (value.includes("action")) return "✓";
  if (value.includes("track")) return "◎";
  if (value.includes("overview")) return "◈";

  return "✧";
}

function GrowthCoach() {
  const [advice, setAdvice] = useState("");
  const [summary, setSummary] = useState(null);
  const [businessProfile, setBusinessProfile] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [language, setLanguage] = useState(() => {
    const preferences = readPreferences();
    return preferences.aiLanguage || "en";
  });

  const [question, setQuestion] = useState("");
  const [chatMessages, setChatMessages] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState("");

  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const recognitionRef = useRef(null);
  const messagesEndRef = useRef(null);

  const preferences = readPreferences();

  const selectedLanguage =
    LANGUAGES.find((item) => item.value === language) ||
    LANGUAGES[0];

  // ---------------------------------------------
  // AUTO-SCROLL CHAT
  // ---------------------------------------------

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [chatMessages, chatLoading]);

  // ---------------------------------------------
  // CLEANUP
  // ---------------------------------------------

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();

      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // ---------------------------------------------
  // GENERATE BUSINESS INSIGHTS
  // ---------------------------------------------

  async function generateAdvice() {
    setLoading(true);
    setError("");
    setChatError("");

    try {
      const result = await api.getGrowthAdvice({
        language,
        simple_explanations:
          preferences.simpleExplanations ?? true,
        growth_suggestions:
          preferences.growthSuggestions ?? true,
      });

      setAdvice(result.advice || "");
      setSummary(result.financial_summary || null);
      setBusinessProfile(result.business_profile || null);

      // Start a fresh conversation when insights are regenerated.
      setChatMessages([]);
      setQuestion("");
    } catch (err) {
      setError(
        err.message || "Unable to generate business insights."
      );
    } finally {
      setLoading(false);
    }
  }

  // ---------------------------------------------
  // CONVERSATIONAL AI COACH
  // ---------------------------------------------

  async function askQuestion(customQuestion) {
    const message = (customQuestion || question).trim();

    if (!message || chatLoading) return;

    if (!summary) {
      setChatError(
        "Generate your business insights first to start chatting."
      );
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
    }

    setChatError("");
    setQuestion("");

    // Capture previous messages before adding the new question.
    // The current question is sent separately to the backend.
    const previousHistory = chatMessages.slice(-12);

    setChatMessages((previous) => [
      ...previous,
      { role: "user", text: message },
    ]);

    setChatLoading(true);

    try {
      const result = await api.askGrowthCoach(message, {
        language,
        simple_explanations:
          preferences.simpleExplanations ?? true,

        // Send the previous conversation to Gemini.
        conversation_history: previousHistory,
      });

      setChatMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: result.answer || "I couldn't generate an answer.",
        },
      ]);
    } catch (err) {
      setChatError(
        err.message || "Unable to get a response from your coach."
      );
    } finally {
      setChatLoading(false);
    }
  }

  // ---------------------------------------------
  // VOICE INPUT
  // ---------------------------------------------

  function startVoiceInput() {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setChatError(
        "Voice input is not supported in this browser. Please use a supported browser such as Chrome."
      );
      return;
    }

    setChatError("");

    const recognition = new SpeechRecognition();

    recognition.lang = selectedLanguage.speech;
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setListening(true);
    };

    recognition.onresult = (event) => {
      let transcript = "";

      for (
        let index = event.resultIndex;
        index < event.results.length;
        index++
      ) {
        transcript += event.results[index][0].transcript;
      }

      setQuestion(transcript);
    };

    recognition.onerror = (event) => {
      if (event.error !== "aborted") {
        setChatError(
          event.error === "not-allowed"
            ? "Microphone permission was denied. Please allow microphone access."
            : "Voice recognition failed. Please try again."
        );
      }

      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch {
      setListening(false);
      recognitionRef.current = null;
      setChatError("Unable to start voice recognition.");
    }
  }

  function stopVoiceInput() {
    recognitionRef.current?.stop();
    setListening(false);
  }

  // ---------------------------------------------
  // AI VOICE RESPONSE
  // ---------------------------------------------

  function speakAnswer(text) {
    if (!("speechSynthesis" in window)) {
      setChatError(
        "Audio playback is not supported in this browser."
      );
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);

    utterance.lang = selectedLanguage.speech;
    utterance.rate = 0.95;

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }

  function stopSpeaking() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    setSpeaking(false);
  }

  // ---------------------------------------------
  // INSIGHT SECTIONS
  // ---------------------------------------------

  const insightSections = parseAdvice(advice);

  // ---------------------------------------------
  // UI
  // ---------------------------------------------

  return (
    <section className="growth-coach">

      {/* PREMIUM WELCOME HERO */}

      <div className="gc-hero">
        <div className="gc-hero-content">
          <div className="gc-hero-label">
            <span className="gc-live-dot" />
            YOUR AI BUSINESS PARTNER
          </div>

          <h2>
            Let's grow your business
            <span> smarter.</span>
          </h2>

          <p>
            Understand your numbers, discover opportunities
            and make confident business decisions with your
            personal AI Growth Coach.
          </p>

          <div className="gc-hero-tags">
            <span>✦ AI-powered guidance</span>
            <span>♡ Built for entrepreneurs</span>
          </div>
        </div>

        <div className="gc-orb-wrapper" aria-hidden="true">
          <div className="gc-orb">
            <span>✦</span>
          </div>

          <div className="gc-orb-ring" />
          <div className="gc-orb-small gc-orb-one">₹</div>
          <div className="gc-orb-small gc-orb-two">↗</div>
        </div>
      </div>

      {/* LANGUAGE SELECTION */}

      <div className="gc-toolbar">
        <div>
          <span className="gc-toolbar-label">
            YOUR PREFERRED LANGUAGE
          </span>
          <p>Choose how your coach communicates with you.</p>
        </div>

        <select
          value={language}
          onChange={(event) => {
            const nextLanguage = event.target.value;

            setLanguage(nextLanguage);
            setChatError("");
            stopSpeaking();

            if (listening) {
              stopVoiceInput();
            }
          }}
          className="gc-language-select"
          aria-label="Preferred language"
        >
          {LANGUAGES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      {/* BUSINESS OVERVIEW */}

      <div className="gc-section-heading">
        <div>
          <span className="gc-eyebrow">
            YOUR BUSINESS AT A GLANCE
          </span>
          <h3>Business Health Overview</h3>
          <p>Your recorded financial activity in SakhiBiz.</p>
        </div>
      </div>

      {summary ? (
        <div className="gc-stats-grid">
          <div className="gc-stat-card gc-stat-sales">
            <div className="gc-stat-top">
              <span>Total Sales</span>
              <span className="gc-stat-icon">↗</span>
            </div>
            <strong>{formatCurrency(summary.total_sales)}</strong>
            <small>Recorded sales</small>
          </div>

          <div className="gc-stat-card gc-stat-expenses">
            <div className="gc-stat-top">
              <span>Total Expenses</span>
              <span className="gc-stat-icon">₹</span>
            </div>
            <strong>{formatCurrency(summary.total_expenses)}</strong>
            <small>Recorded expenses</small>
          </div>

          <div className="gc-stat-card gc-stat-net">
            <div className="gc-stat-top">
              <span>Net Amount</span>
              <span className="gc-stat-icon">◎</span>
            </div>
            <strong>
              {formatCurrency(
                summary.net_amount_before_other_costs
              )}
            </strong>
            <small>Before other costs</small>
          </div>

          <div className="gc-stat-card gc-stat-count">
            <div className="gc-stat-top">
              <span>Transactions</span>
              <span className="gc-stat-icon">▤</span>
            </div>
            <strong>{summary.transaction_count}</strong>
            <small>Recorded entries</small>
          </div>
        </div>
      ) : (
        <div className="gc-overview-empty">
          <span>◎</span>
          <div>
            <strong>Your financial overview will appear here.</strong>
            <p>
              Generate insights to view your actual recorded
              sales, expenses and transaction activity.
            </p>
          </div>
        </div>
      )}

      {/* BUSINESS PROFILE CONTEXT */}

      {businessProfile && (
        <div className="gc-business-context">
          <span className="gc-eyebrow">BUSINESS CONTEXT</span>
          <strong>{businessProfile.business_name}</strong>
          <p>
            {businessProfile.business_category}
            {businessProfile.business_location
              ? ` · ${businessProfile.business_location}`
              : ""}
          </p>
        </div>
      )}

      {/* GENERATE AI INSIGHTS */}

      <div className="gc-generate-panel">
        <div className="gc-generate-content">
          <span className="gc-eyebrow">
            INTELLIGENT BUSINESS ANALYSIS
          </span>
          <h3>Discover what your numbers are telling you.</h3>
          <p>
            Let SakhiBiz analyse your recorded transactions
            and turn financial information into practical
            business guidance.
          </p>
        </div>

        <button
          className="gc-generate-button"
          onClick={generateAdvice}
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="gc-button-spinner" />
              Analysing your business...
            </>
          ) : (
            <>
              <span>✦</span>
              {advice
                ? "Refresh Business Insights"
                : "Generate Business Insights"}
            </>
          )}
        </button>
      </div>

      {loading && (
        <div className="gc-loading">
          <span className="gc-spinner" />
          <div>
            <strong>Your AI coach is thinking...</strong>
            <p>Understanding your recorded business activity.</p>
          </div>
        </div>
      )}

      {error && (
        <div className="gc-error" role="alert">
          <strong>We couldn't generate your insights.</strong>
          <p>{error}</p>
        </div>
      )}

      {/* EMPTY RECORDS */}

      {summary && Number(summary.transaction_count) === 0 && (
        <div className="gc-empty-records">
          <span className="gc-empty-icon">✦</span>
          <div>
            <h3>Your business journey starts here.</h3>
            <p>
              You haven't recorded any transactions yet.
              Add your first sale or expense to unlock
              personalised financial insights.
            </p>
          </div>
        </div>
      )}

      {/* AI INSIGHTS */}

      {advice &&
        summary &&
        Number(summary.transaction_count) > 0 && (
          <div className="gc-insights-area">
            <div className="gc-section-heading">
              <div>
                <span className="gc-eyebrow">
                  PERSONALIZED AI ANALYSIS
                </span>
                <h3>Your Business Insights</h3>
                <p>
                  Guidance based on your recorded financial
                  information.
                </p>
              </div>

              <span className="gc-ai-badge">✦ AI INSIGHTS</span>
            </div>

            <div className="gc-insight-grid">
              {insightSections.map((section, index) => {
                const paragraphs = [];
                const bullets = [];

                section.content.forEach((line) => {
                  const isBullet =
                    /^[-*]\s/.test(line) ||
                    /^\d+[.)]\s/.test(line);

                  if (isBullet) {
                    bullets.push(
                      cleanAdviceText(
                        line.replace(/^([-*]\s*|\d+[.)]\s*)/, "")
                      )
                    );
                  } else {
                    paragraphs.push(cleanAdviceText(line));
                  }
                });

                return (
                  <article
                    className={`gc-insight-card ${
                      index === 0 ? "gc-insight-featured" : ""
                    }`}
                    key={`${section.title}-${index}`}
                  >
                    <div className="gc-insight-card-heading">
                      <span className="gc-insight-icon">
                        {getInsightIcon(section.title)}
                      </span>
                      <h4>{section.title}</h4>
                    </div>

                    <div className="gc-insight-content">
                      {paragraphs.map((line, lineIndex) => (
                        <p key={`p-${lineIndex}`}>{line}</p>
                      ))}

                      {bullets.length > 0 && (
                        <ul>
                          {bullets.map((line, lineIndex) => (
                            <li key={`b-${lineIndex}`}>{line}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="gc-disclaimer">
              <span>ⓘ</span>
              <p>
                These suggestions are AI-generated guidance
                based on your recorded information. Review
                them alongside your actual business needs.
                Net amount is not necessarily actual profit.
              </p>
            </div>
          </div>
        )}

      {/* CONVERSATIONAL AI COACH */}

      <div className="gc-chat-panel">
        <div className="gc-chat-header">
          <div className="gc-chat-avatar">✦</div>

          <div>
            <span className="gc-eyebrow">
              YOUR PERSONAL AI MENTOR
            </span>
            <h3>Ask Your Growth Coach</h3>
            <p>Have a question? Let's figure it out together.</p>
          </div>

          <span className="gc-chat-status">AI COACH</span>
        </div>

        <div className="gc-chat-suggestions">
          {SUGGESTED_QUESTIONS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => askQuestion(item)}
              disabled={chatLoading || !summary}
            >
              {item} <span>↗</span>
            </button>
          ))}
        </div>

        {chatMessages.length > 0 && (
          <div className="gc-chat-messages">
            {chatMessages.map((message, index) => (
              <div
                key={index}
                className={`gc-chat-message ${
                  message.role === "user"
                    ? "gc-chat-user"
                    : "gc-chat-assistant"
                }`}
              >
                <div className="gc-message-role">
                  {message.role === "user"
                    ? "YOU"
                    : "SAKHIBIZ AI"}
                </div>

                <p>{message.text}</p>

                {message.role === "assistant" && (
                  <button
                    type="button"
                    className="gc-speak-button"
                    onClick={() =>
                      speaking
                        ? stopSpeaking()
                        : speakAnswer(message.text)
                    }
                  >
                    {speaking
                      ? "■ Stop audio"
                      : "♫ Listen to answer"}
                  </button>
                )}
              </div>
            ))}

            <div ref={messagesEndRef} />
          </div>
        )}

        {chatLoading && (
          <div className="gc-chat-thinking">
            <span className="gc-spinner" />
            Your coach is preparing an answer...
          </div>
        )}

        {chatError && (
          <div className="gc-chat-error" role="alert">
            {chatError}
          </div>
        )}

        <form
          className="gc-chat-composer"
          onSubmit={(event) => {
            event.preventDefault();
            askQuestion();
          }}
        >
          <input
            type="text"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder={
              summary
                ? "Ask anything about your business..."
                : "Generate insights first to start chatting..."
            }
            disabled={!summary || chatLoading}
            maxLength={1000}
          />

          <button
            type="button"
            className={`gc-mic-button ${
              listening ? "gc-mic-active" : ""
            }`}
            onClick={
              listening ? stopVoiceInput : startVoiceInput
            }
            disabled={!summary || chatLoading}
            aria-label={
              listening ? "Stop voice input" : "Start voice input"
            }
            title={
              listening ? "Stop listening" : "Speak your question"
            }
          >
            {listening ? "■" : "🎙"}
          </button>

          <button
            type="submit"
            className="gc-send-button"
            disabled={!question.trim() || !summary || chatLoading}
          >
            ↑
          </button>
        </form>

        {listening && (
          <p className="gc-listening-message">
            Listening in {selectedLanguage.label}...
          </p>
        )}

        <p className="gc-chat-footnote">
          AI-generated guidance can make mistakes.
          Always use your own judgement for business decisions.
        </p>
      </div>
    </section>
  );
}

export default GrowthCoach;