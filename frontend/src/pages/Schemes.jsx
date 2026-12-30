
import { useMemo, useState } from "react";
import { api } from "../services/api";

const schemes = [
  {
    id: "udyam",
    name: "Udyam Registration",
    category: "Business Registration",
    audience: "New and existing micro, small and medium enterprises",
    description:
      "Register your enterprise with the Ministry of MSME and receive a permanent Udyam Registration Number.",
    benefits: [
      "Free online registration",
      "Paperless, self-declaration-based process",
      "Permanent registration number and online certificate",
      "No renewal required",
    ],
    note:
      "Aadhaar is required. PAN and GST details are applicable according to the enterprise type and relevant tax rules. The official portal does not require document uploads for registration.",
    url: "https://udyamregistration.gov.in/",
    button: "Visit Udyam Portal",
    tags: ["registration", "msme", "new business"],
  },
  {
    id: "mudra",
    name: "Pradhan Mantri MUDRA Yojana",
    category: "Business Finance",
    audience: "Small businesses seeking finance for income-generating activities",
    description:
      "Institutional credit support for eligible micro enterprises in manufacturing, trading, services and allied agricultural activities.",
    benefits: [
      "Supports term-loan and working-capital needs",
      "Applications are handled through participating lending institutions",
      "Collateral is not required under the scheme",
    ],
    loanCategories: [
      { name: "Shishu", amount: "Up to ₹50,000" },
      { name: "Kishor", amount: "Above ₹50,000 to ₹5 lakh" },
      { name: "Tarun", amount: "Above ₹5 lakh to ₹10 lakh" },
      { name: "Tarun Plus", amount: "Above ₹10 lakh to ₹20 lakh*" },
    ],
    note:
      "*Tarun Plus is for entrepreneurs who have successfully repaid a previous Tarun-category loan. Loan approval and terms depend on the lending institution's assessment.",
    url: "https://www.financialservices.gov.in/pradhan-mantri-mudra-yojana-pmmy",
    button: "Explore MUDRA Scheme",
    tags: ["loan", "finance", "business funding"],
  },
  {
    id: "anandadhara",
    name: "Anandadhara – WBSRLM",
    category: "Women & SHG Support",
    audience: "Rural women who are members of eligible Self-Help Groups",
    description:
      "West Bengal's State Rural Livelihoods Mission supports women's Self-Help Groups through livelihood development and access to institutional support.",
    benefits: [
      "Support for women-led Self-Help Groups",
      "Livelihood and skill-development initiatives",
      "Facilitation of access to institutional credit",
      "Support through SHG federations and local programme structures",
    ],
    note:
      "Eligibility and benefits depend on SHG membership, programme conditions and local implementation. Contact your local Anandadhara Block Mission Management Unit or SHG federation for guidance.",
    url: "https://www.anandadhara.wb.gov.in/",
    button: "Visit Anandadhara",
    tags: ["women", "rural", "self help group", "shg"],
  },
];

const documentGroups = [
  {
    title: "Business identity and details",
    items: [
      "Business name and activity details",
      "Business address and contact details",
      "Business start date, if applicable",
    ],
  },
  {
    title: "Commonly requested identity and banking details",
    items: [
      "Aadhaar details, where required",
      "PAN details, where applicable",
      "Bank account details and passbook",
    ],
  },
  {
    title: "Finance application preparation",
    items: [
      "Estimated loan amount and purpose",
      "Simple business plan or project details",
      "Available sales and expense records",
      "Quotations or cost estimates, if relevant",
    ],
  },
  {
    title: "Self-Help Group preparation",
    items: [
      "SHG membership and group details",
      "Group bank account details",
      "Group meeting, savings and account records",
    ],
  },
];

const schemeChecklists = {
  udyam: {
    title: "Udyam registration preparation",
    note: "The official Udyam portal states that documents do not need to be uploaded. Keep the required information available while registering.",
    items: [
      "Aadhaar details of the proprietor or authorised signatory, as applicable",
      "PAN details, where applicable",
      "Business name and activity details",
      "Business address and contact information",
      "Bank account and IFSC details, if requested in the process",
    ],
  },
  mudra: {
    title: "MUDRA loan application preparation",
    note: "The lending institution decides its application documents and assessment. Confirm its current checklist before submitting.",
    items: [
      "Identity and address proof as requested by the lender",
      "Business activity and ownership details",
      "Bank account details and available bank statements",
      "Loan amount and intended use of funds",
      "Estimated project cost, quotations or business plan, if relevant",
      "Available sales, expense and repayment records",
    ],
  },
  anandadhara: {
    title: "Anandadhara / SHG preparation",
    note: "Requirements depend on local programme implementation. Contact your SHG federation or Block Mission Management Unit.",
    items: [
      "SHG membership and group details",
      "Group bank account information",
      "Group savings and meeting records",
      "Livelihood or business activity details",
      "Any records requested by the local SHG federation",
    ],
  },
};

const categories = [
  "All",
  "Business Registration",
  "Business Finance",
  "Women & SHG Support",
];

const languageOptions = [
  { value: "en", label: "English" },
  { value: "bn", label: "বাংলা (Bengali)" },
  { value: "hi", label: "हिन्दी (Hindi)" },
];

const uiText = {
  en: {
    assistantTitle: "Your AI Scheme Assistant",
    assistantSubtitle:
      "Tell me about your business. I’ll help you understand relevant support programmes and prepare your next steps.",
    language: "Response language",
    businessType: "What kind of business do you run or plan to start?",
    businessTypePlaceholder: "e.g. tailoring, food business, retail shop",
    stage: "What stage is your business at?",
    location: "Where is your business located?",
    locationPlaceholder: "e.g. Durgapur, West Bengal",
    shg: "Are you a member of a Self-Help Group (SHG)?",
    funding: "How much funding are you considering?",
    ask: "Ask SakhiBiz",
    questionPlaceholder: "Ask about eligibility, documents, application steps...",
    send: "Send",
    thinking: "Checking the scheme guidance...",
    start: "Start with a few details",
    chatWelcome:
      "Hello! I can help you explore Udyam Registration, MUDRA and Anandadhara. Tell me what you need help with.",
    suggestions: [
      "Which scheme should I explore first?",
      "What documents should I prepare for MUDRA?",
      "How can I register my small business?",
    ],
    noHistory: "Your conversation will appear here.",
    clear: "Clear conversation",
    recommendationTitle: "Suggested starting points",
    recommendationText:
      "These are preliminary matches based on the information you entered, not an official eligibility decision.",
    documents: "Scheme-specific preparation checklist",
    prepared: "prepared",
    application: "Application steps",
    official: "Open official website",
    businessStages: [
      "I have only a business idea",
      "I am starting my business",
      "I already run a business",
      "I want to expand my business",
    ],
    shgOptions: ["Yes", "No", "Not sure"],
    fundingOptions: [
      "No funding needed right now",
      "Up to ₹50,000",
      "₹50,000 – ₹5 lakh",
      "₹5 lakh – ₹10 lakh",
      "₹10 lakh – ₹20 lakh",
      "Not sure yet",
    ],
  },
  bn: {
    assistantTitle: "আপনার AI স্কিম সহায়ক",
    assistantSubtitle:
      "আপনার ব্যবসা সম্পর্কে বলুন। উপযুক্ত সরকারি সহায়তা এবং পরবর্তী পদক্ষেপ বুঝতে আমি সাহায্য করব।",
    language: "উত্তরের ভাষা",
    businessType: "আপনি কী ধরনের ব্যবসা করেন বা শুরু করতে চান?",
    businessTypePlaceholder: "যেমন: সেলাই, খাবারের ব্যবসা, দোকান",
    stage: "আপনার ব্যবসা এখন কোন পর্যায়ে?",
    location: "আপনার ব্যবসা কোথায় অবস্থিত?",
    locationPlaceholder: "যেমন: দুর্গাপুর, পশ্চিমবঙ্গ",
    shg: "আপনি কি স্বনির্ভর গোষ্ঠীর (SHG) সদস্য?",
    funding: "আপনি কত টাকার অর্থসাহায্য ভাবছেন?",
    ask: "সাখিবিজকে জিজ্ঞাসা করুন",
    questionPlaceholder: "যোগ্যতা, নথি বা আবেদন সম্পর্কে প্রশ্ন করুন...",
    send: "পাঠান",
    thinking: "তথ্য যাচাই করা হচ্ছে...",
    start: "কয়েকটি তথ্য দিয়ে শুরু করুন",
    chatWelcome:
      "নমস্কার! Udyam Registration, MUDRA এবং Anandadhara সম্পর্কে জানতে আমি সাহায্য করতে পারি।",
    suggestions: [
      "আমার কোন প্রকল্পটি দেখা উচিত?",
      "MUDRA-এর জন্য কী নথি লাগতে পারে?",
      "ছোট ব্যবসা কীভাবে নিবন্ধন করব?",
    ],
    noHistory: "আপনার কথোপকথন এখানে দেখা যাবে।",
    clear: "কথোপকথন মুছুন",
    recommendationTitle: "আপনার জন্য সম্ভাব্য সহায়তা",
    recommendationText:
      "এগুলি আপনার দেওয়া তথ্যের ভিত্তিতে প্রাথমিক পরামর্শ, সরকারি যোগ্যতার সিদ্ধান্ত নয়।",
    documents: "প্রকল্প অনুযায়ী প্রস্তুতির তালিকা",
    prepared: "প্রস্তুত",
    application: "আবেদনের ধাপ",
    official: "সরকারি ওয়েবসাইট খুলুন",
    businessStages: [
      "শুধু ব্যবসার ধারণা আছে",
      "ব্যবসা শুরু করছি",
      "ইতিমধ্যে ব্যবসা চালাই",
      "ব্যবসা বাড়াতে চাই",
    ],
    shgOptions: ["হ্যাঁ", "না", "নিশ্চিত নই"],
    fundingOptions: [
      "এখন অর্থসাহায্য লাগবে না",
      "₹৫০,০০০ পর্যন্ত",
      "₹৫০,০০০ – ₹৫ লক্ষ",
      "₹৫ লক্ষ – ₹১০ লক্ষ",
      "₹১০ লক্ষ – ₹২০ লক্ষ",
      "এখনও নিশ্চিত নই",
    ],
  },
  hi: {
    assistantTitle: "आपका AI योजना सहायक",
    assistantSubtitle:
      "अपने व्यवसाय के बारे में बताएं। मैं उपयुक्त सरकारी सहायता और अगले कदम समझने में मदद करूंगा।",
    language: "जवाब की भाषा",
    businessType: "आप किस तरह का व्यवसाय चलाते हैं या शुरू करना चाहते हैं?",
    businessTypePlaceholder: "जैसे सिलाई, खाद्य व्यवसाय, दुकान",
    stage: "आपका व्यवसाय किस चरण में है?",
    location: "आपका व्यवसाय कहाँ स्थित है?",
    locationPlaceholder: "जैसे दुर्गापुर, पश्चिम बंगाल",
    shg: "क्या आप स्वयं सहायता समूह (SHG) की सदस्य हैं?",
    funding: "आप कितनी वित्तीय सहायता चाहती हैं?",
    ask: "सखीबिज से पूछें",
    questionPlaceholder: "पात्रता, दस्तावेज़ या आवेदन के बारे में पूछें...",
    send: "भेजें",
    thinking: "योजना की जानकारी देखी जा रही है...",
    start: "कुछ जानकारी से शुरुआत करें",
    chatWelcome:
      "नमस्ते! मैं Udyam Registration, MUDRA और Anandadhara के बारे में जानकारी देने में मदद कर सकता हूँ।",
    suggestions: [
      "मुझे कौन सी योजना देखनी चाहिए?",
      "MUDRA के लिए कौन से दस्तावेज़ तैयार करूँ?",
      "छोटा व्यवसाय कैसे पंजीकृत करूँ?",
    ],
    noHistory: "आपकी बातचीत यहाँ दिखाई देगी।",
    clear: "बातचीत साफ़ करें",
    recommendationTitle: "आपके लिए संभावित विकल्प",
    recommendationText:
      "ये आपके दिए गए विवरण पर आधारित शुरुआती सुझाव हैं, आधिकारिक पात्रता का निर्णय नहीं।",
    documents: "योजना के अनुसार तैयारी की सूची",
    prepared: "तैयार",
    application: "आवेदन के चरण",
    official: "आधिकारिक वेबसाइट खोलें",
    businessStages: [
      "मेरे पास केवल व्यवसाय का विचार है",
      "मैं व्यवसाय शुरू कर रही हूँ",
      "मैं पहले से व्यवसाय चला रही हूँ",
      "मैं व्यवसाय बढ़ाना चाहती हूँ",
    ],
    shgOptions: ["हाँ", "नहीं", "पता नहीं"],
    fundingOptions: [
      "अभी वित्तीय सहायता नहीं चाहिए",
      "₹50,000 तक",
      "₹50,000 – ₹5 लाख",
      "₹5 लाख – ₹10 लाख",
      "₹10 लाख – ₹20 लाख",
      "अभी निश्चित नहीं",
    ],
  },
};

const applicationSteps = {
  udyam: [
    "Open the official Udyam Registration portal.",
    "Choose the new entrepreneur registration option.",
    "Complete the required Aadhaar and verification process.",
    "Enter the enterprise details requested by the portal.",
    "Submit the self-declaration and follow the portal instructions.",
  ],
  mudra: [
    "Identify the business purpose and amount required.",
    "Prepare the business and financial information requested by the lender.",
    "Approach a participating bank, NBFC or other eligible lending institution.",
    "Complete the lender's application and submit requested documents.",
    "Wait for the lender's assessment and decision on the application.",
  ],
  anandadhara: [
    "Contact your local SHG federation or Anandadhara block office.",
    "Ask about local SHG membership and programme conditions.",
    "Discuss your livelihood or business activity with the group.",
    "Prepare group and business records requested by the local programme team.",
    "Follow the local federation or programme team's guidance.",
  ],
};

function Schemes() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [checkedItems, setCheckedItems] = useState([]);
  const [expandedScheme, setExpandedScheme] = useState(null);

  const [language, setLanguage] = useState("en");
  const [businessType, setBusinessType] = useState("");
  const [businessStage, setBusinessStage] = useState("");
  const [location, setLocation] = useState("");
  const [shgMember, setShgMember] = useState("");
  const [fundingRequirement, setFundingRequirement] = useState("");
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [assistantLoading, setAssistantLoading] = useState(false);
  const [assistantError, setAssistantError] = useState("");
  const [matchedSchemes, setMatchedSchemes] = useState([]);
  const [activeChecklist, setActiveChecklist] = useState("udyam");
  const [schemeChecks, setSchemeChecks] = useState({});

  const t = uiText[language];

  const filteredSchemes = useMemo(() => {
    const query = search.trim().toLowerCase();

    return schemes.filter((scheme) => {
      const matchesCategory =
        selectedCategory === "All" ||
        scheme.category === selectedCategory;

      const searchableText = [
        scheme.name,
        scheme.category,
        scheme.description,
        scheme.audience,
        ...scheme.tags,
      ]
        .join(" ")
        .toLowerCase();

      return matchesCategory && searchableText.includes(query);
    });
  }, [search, selectedCategory]);

  const totalChecklistItems = documentGroups.reduce(
    (total, group) => total + group.items.length,
    0
  );

  const progress = Math.round(
    (checkedItems.length / totalChecklistItems) * 100
  );

  const activeSchemeChecklist = schemeChecklists[activeChecklist];
  const activeScheme = schemes.find((item) => item.id === activeChecklist);
  const activeChecks = schemeChecks[activeChecklist] || [];
  const activeChecklistProgress = Math.round(
    (activeChecks.length / activeSchemeChecklist.items.length) * 100
  );

  function toggleChecklistItem(item) {
    setCheckedItems((previous) =>
      previous.includes(item)
        ? previous.filter((value) => value !== item)
        : [...previous, item]
    );
  }

  function toggleSchemeCheck(schemeId, item) {
    setSchemeChecks((previous) => {
      const current = previous[schemeId] || [];
      const next = current.includes(item)
        ? current.filter((value) => value !== item)
        : [...current, item];

      return { ...previous, [schemeId]: next };
    });
  }

  function getRecommendations() {
    const matches = [];

    if (
      businessType.trim() ||
      businessStage === "I am starting my business" ||
      businessStage === "I already run a business" ||
      businessStage === "I want to expand my business"
    ) {
      matches.push("udyam");
    }

    if (
      fundingRequirement &&
      fundingRequirement !== "No funding needed right now"
    ) {
      matches.push("mudra");
    }

    if (shgMember === "Yes") {
      matches.push("anandadhara");
    }

    if (matches.length === 0) {
      matches.push("udyam", "mudra", "anandadhara");
    }

    setMatchedSchemes([...new Set(matches)]);
  }

  async function sendQuestion(customQuestion) {
    const text = (customQuestion || question).trim();
    if (!text || assistantLoading) return;

    const userMessage = { role: "user", text };
    const nextMessages = [...messages, userMessage];

    setMessages(nextMessages);
    setQuestion("");
    setAssistantError("");
    setAssistantLoading(true);

    try {
      const conversationHistory = nextMessages.slice(-8).map((message) => ({
        role: message.role,
        text: message.text,
      }));

      const response = await api.askSchemeAssistant(text, {
        language,
        business_type: businessType,
        business_stage: businessStage,
        location,
        shg_member: shgMember,
        funding_requirement: fundingRequirement,
        conversation_history: conversationHistory.slice(0, -1),
      });

      const answer =
        response?.answer ||
        response?.guidance ||
        response?.response ||
        response?.message;

      if (!answer || typeof answer !== "string") {
        throw new Error("The assistant returned an empty response. Please try again.");
      }

      setMessages((previous) => [
        ...previous,
        { role: "assistant", text: answer },
      ]);
    } catch (error) {
      setAssistantError(
        error?.message ||
          "I couldn't connect to the scheme assistant. Please try again."
      );
    } finally {
      setAssistantLoading(false);
    }
  }

  function startGuidance() {
    getRecommendations();

    const summary = [
      businessType ? `Business: ${businessType}` : "",
      businessStage ? `Stage: ${businessStage}` : "",
      location ? `Location: ${location}` : "",
      shgMember ? `SHG membership: ${shgMember}` : "",
      fundingRequirement ? `Funding requirement: ${fundingRequirement}` : "",
    ]
      .filter(Boolean)
      .join("; ");

    const prompt = summary
      ? `Based on these details, explain which of Udyam Registration, PM MUDRA Yojana and Anandadhara I should explore first. Give me the next practical steps, possible eligibility considerations and documents to prepare. Do not assume eligibility. My details: ${summary}`
      : "Help me understand which of Udyam Registration, PM MUDRA Yojana and Anandadhara I should explore first. Ask me any important questions you need.";

    sendQuestion(prompt);
  }

  function clearConversation() {
    setMessages([]);
    setAssistantError("");
  }

  return (
    <div className="page-container schemes-page">
      <header className="page-header">
        <p className="page-eyebrow">BUSINESS SUPPORT</p>
        <h1>Schemes & Support</h1>
        <p>
          Discover government support programmes, understand the basics
          and prepare for your next business step.
        </p>
      </header>

      <section className="schemes-hero">
        <div>
          <span className="schemes-hero-label">SAKHIBIZ SUPPORT DESK</span>
          <h2>Your business journey deserves support.</h2>
          <p>
            Explore registration, finance and women-led enterprise
            support resources in one place.
          </p>
          <a href="#available-schemes" className="schemes-hero-link">
            Explore support programmes <span>→</span>
          </a>
        </div>
        <div className="schemes-hero-icon" aria-hidden="true">
          <span>₹</span>
          <span>✦</span>
        </div>
      </section>

      <section className="scheme-ai-panel">
        <div className="scheme-ai-heading">
          <div className="scheme-ai-brand">
            <div className="scheme-ai-orb">✦</div>
            <div>
              <span className="scheme-ai-kicker">SAKHIBIZ INTELLIGENCE</span>
              <h2>{t.assistantTitle}</h2>
              <p>{t.assistantSubtitle}</p>
            </div>
          </div>
          <span className="scheme-ai-status">
            <i /> AI support
          </span>
        </div>

        <div className="scheme-ai-language">
          <label htmlFor="scheme-ai-language">{t.language}</label>
          <select
            id="scheme-ai-language"
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
          >
            {languageOptions.map((option) => (
              <option value={option.value} key={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="scheme-ai-body">
          <section className="scheme-profile-card">
            <div className="scheme-ai-section-title">
              <span>01</span>
              <div>
                <h3>{t.start}</h3>
                <p>Share a little context for more relevant guidance.</p>
              </div>
            </div>

            <div className="scheme-ai-field">
              <label htmlFor="scheme-business-type">{t.businessType}</label>
              <input
                id="scheme-business-type"
                value={businessType}
                onChange={(event) => setBusinessType(event.target.value)}
                placeholder={t.businessTypePlaceholder}
                maxLength={120}
              />
            </div>

            <div className="scheme-ai-field">
              <label htmlFor="scheme-business-stage">{t.stage}</label>
              <select
                id="scheme-business-stage"
                value={businessStage}
                onChange={(event) => setBusinessStage(event.target.value)}
              >
                <option value="">Choose an option</option>
                {[
                  "I have only a business idea",
                  "I am starting my business",
                  "I already run a business",
                  "I want to expand my business",
                ].map((value, index) => (
                  <option key={value} value={value}>
                    {t.businessStages[index]}
                  </option>
                ))}
              </select>
            </div>

            <div className="scheme-ai-field">
              <label htmlFor="scheme-location">{t.location}</label>
              <input
                id="scheme-location"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder={t.locationPlaceholder}
                maxLength={120}
              />
            </div>

            <div className="scheme-ai-field">
              <label htmlFor="scheme-shg">{t.shg}</label>
              <select
                id="scheme-shg"
                value={shgMember}
                onChange={(event) => setShgMember(event.target.value)}
              >
                <option value="">Choose an option</option>
                {["Yes", "No", "Not sure"].map((value, index) => (
                  <option value={value} key={value}>
                    {t.shgOptions[index]}
                  </option>
                ))}
              </select>
            </div>

            <div className="scheme-ai-field">
              <label htmlFor="scheme-funding">{t.funding}</label>
              <select
                id="scheme-funding"
                value={fundingRequirement}
                onChange={(event) => setFundingRequirement(event.target.value)}
              >
                <option value="">Choose an option</option>
                {[
                  "No funding needed right now",
                  "Up to ₹50,000",
                  "₹50,000 – ₹5 lakh",
                  "₹5 lakh – ₹10 lakh",
                  "₹10 lakh – ₹20 lakh",
                  "Not sure yet",
                ].map((value, index) => (
                  <option value={value} key={value}>
                    {t.fundingOptions[index]}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="scheme-match-button"
              onClick={startGuidance}
              disabled={assistantLoading}
            >
              <span>✦</span> {t.ask}
            </button>

            <p className="scheme-ai-privacy">
              Share only general business details. Never enter Aadhaar
              numbers, bank account numbers, passwords or OTPs here.
            </p>
          </section>

          <section className="scheme-chat-card">
            <div className="scheme-chat-header">
              <div className="scheme-chat-avatar">S</div>
              <div>
                <strong>SakhiBiz AI</strong>
                <span>Scheme guidance assistant</span>
              </div>
              <button
                type="button"
                className="scheme-chat-clear"
                onClick={clearConversation}
                disabled={messages.length === 0 || assistantLoading}
              >
                {t.clear}
              </button>
            </div>

            <div className="scheme-chat-messages" aria-live="polite">
              {messages.length === 0 ? (
                <div className="scheme-chat-empty">
                  <div className="scheme-chat-welcome-icon">✦</div>
                  <h3>Let's find your next step.</h3>
                  <p>{t.chatWelcome}</p>
                  <div className="scheme-chat-suggestions">
                    {t.suggestions.map((suggestion) => (
                      <button
                        type="button"
                        key={suggestion}
                        onClick={() => sendQuestion(suggestion)}
                        disabled={assistantLoading}
                      >
                        {suggestion} <span>↗</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((message, index) => (
                  <div
                    className={`scheme-chat-message ${message.role}`}
                    key={`${message.role}-${index}`}
                  >
                    {message.role === "assistant" && (
                      <span className="scheme-message-avatar">S</span>
                    )}
                    <div className="scheme-message-bubble">
                      {message.text}
                    </div>
                  </div>
                ))
              )}

              {assistantLoading && (
                <div className="scheme-chat-message assistant">
                  <span className="scheme-message-avatar">S</span>
                  <div className="scheme-message-bubble scheme-typing">
                    <span />
                    <span />
                    <span />
                    {t.thinking}
                  </div>
                </div>
              )}
            </div>

            {assistantError && (
              <div className="scheme-ai-error" role="alert">
                {assistantError}
                <button
                  type="button"
                  onClick={() => sendQuestion(messages[messages.length - 1]?.text)}
                  disabled={assistantLoading || messages.length === 0}
                >
                  Retry
                </button>
              </div>
            )}

            <form
              className="scheme-chat-composer"
              onSubmit={(event) => {
                event.preventDefault();
                sendQuestion();
              }}
            >
              <textarea
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder={t.questionPlaceholder}
                rows={2}
                maxLength={1500}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey
                  ) {
                    event.preventDefault();
                    sendQuestion();
                  }
                }}
              />
              <button
                type="submit"
                disabled={!question.trim() || assistantLoading}
                aria-label={t.send}
              >
                ↗
              </button>
            </form>
            <p className="scheme-chat-hint">
              AI guidance can make mistakes. Verify important details
              with the official scheme authority or lending institution.
            </p>
          </section>
        </div>

        {matchedSchemes.length > 0 && (
          <section className="scheme-match-results">
            <div className="scheme-ai-section-title">
              <span>02</span>
              <div>
                <h3>{t.recommendationTitle}</h3>
                <p>{t.recommendationText}</p>
              </div>
            </div>

            <div className="scheme-match-grid">
              {matchedSchemes.map((id) => {
                const scheme = schemes.find((item) => item.id === id);
                if (!scheme) return null;

                return (
                  <article className="scheme-match-card" key={scheme.id}>
                    <span>{scheme.category}</span>
                    <h4>{scheme.name}</h4>
                    <p>{scheme.description}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveChecklist(scheme.id);
                        document
                          .getElementById("scheme-specific-checklist")
                          ?.scrollIntoView({ behavior: "smooth" });
                      }}
                    >
                      Prepare for this scheme <span>→</span>
                    </button>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </section>

      <section className="schemes-section" id="available-schemes">
        <div className="schemes-section-heading">
          <div>
            <p className="page-eyebrow">EXPLORE OPPORTUNITIES</p>
            <h2>Support programmes</h2>
            <p>Start with the type of support your business needs.</p>
          </div>
          <span className="schemes-count">
            {filteredSchemes.length} programmes
          </span>
        </div>

        <div className="schemes-filters">
          <div className="schemes-search">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              placeholder="Search schemes, loans or support..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search support programmes"
            />
          </div>

          <div className="schemes-category-filters">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={
                  selectedCategory === category
                    ? "scheme-filter active"
                    : "scheme-filter"
                }
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="schemes-grid">
          {filteredSchemes.map((scheme, index) => (
            <article className="scheme-card" key={scheme.id}>
              <div className="scheme-card-top">
                <span className="scheme-number">0{index + 1}</span>
                <span className="scheme-category">{scheme.category}</span>
              </div>

              <h3>{scheme.name}</h3>
              <p className="scheme-audience">{scheme.audience}</p>
              <p className="scheme-description">{scheme.description}</p>

              <div className="scheme-benefits">
                <h4>What it offers</h4>
                <ul>
                  {scheme.benefits.map((benefit) => (
                    <li key={benefit}>
                      <span aria-hidden="true">✓</span>
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>

              {scheme.loanCategories && (
                <div className="mudra-categories">
                  <h4>Loan categories</h4>
                  {scheme.loanCategories.map((loan) => (
                    <div className="mudra-row" key={loan.name}>
                      <span>{loan.name}</span>
                      <strong>{loan.amount}</strong>
                    </div>
                  ))}
                </div>
              )}

              <div className="scheme-note">
                <strong>Important:</strong> {scheme.note}
              </div>

              <div className="scheme-card-actions">
                <a
                  href={scheme.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="scheme-primary-button"
                >
                  {scheme.button} ↗
                </a>

                <button
                  type="button"
                  className="scheme-details-button"
                  onClick={() =>
                    setExpandedScheme(
                      expandedScheme === scheme.id ? null : scheme.id
                    )
                  }
                >
                  {expandedScheme === scheme.id
                    ? "Hide details"
                    : "Who is this for?"}
                </button>
              </div>

              {expandedScheme === scheme.id && (
                <div className="scheme-expanded-details">
                  <strong>Who may find this relevant?</strong>
                  <p>{scheme.audience}</p>
                  <p>
                    This is general guidance, not confirmation of
                    eligibility. Check the official programme conditions
                    before applying.
                  </p>
                </div>
              )}
            </article>
          ))}

          {filteredSchemes.length === 0 && (
            <div className="schemes-empty">
              <h3>No matching programmes found</h3>
              <p>Try another search word or select a different category.</p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("All");
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="schemes-section guidance-section">
        <div className="schemes-section-heading">
          <div>
            <p className="page-eyebrow">FIND YOUR NEXT STEP</p>
            <h2>Which support should you explore?</h2>
            <p>Use these starting points to narrow your search.</p>
          </div>
        </div>

        <div className="guidance-grid">
          <article className="guidance-card">
            <span className="guidance-icon">01</span>
            <h3>I want to register my business</h3>
            <p>
              Explore Udyam Registration to understand MSME registration
              and its requirements.
            </p>
            <a href="https://udyamregistration.gov.in/" target="_blank" rel="noopener noreferrer">
              Explore registration ↗
            </a>
          </article>

          <article className="guidance-card">
            <span className="guidance-icon">02</span>
            <h3>I need funds for my business</h3>
            <p>
              Explore MUDRA loan categories and speak with a participating
              lending institution about your business requirements.
            </p>
            <a href="https://www.financialservices.gov.in/pradhan-mantri-mudra-yojana-pmmy" target="_blank" rel="noopener noreferrer">
              Explore finance ↗
            </a>
          </article>

          <article className="guidance-card">
            <span className="guidance-icon">03</span>
            <h3>I am part of a women's SHG</h3>
            <p>
              Explore Anandadhara and contact your local SHG federation
              or Block Mission Management Unit.
            </p>
            <a href="https://www.anandadhara.wb.gov.in/" target="_blank" rel="noopener noreferrer">
              Explore SHG support ↗
            </a>
          </article>
        </div>
      </section>

      <section
        className="schemes-section scheme-specific-checklist"
        id="scheme-specific-checklist"
      >
        <div className="schemes-section-heading">
          <div>
            <p className="page-eyebrow">PREPARE WITH CONFIDENCE</p>
            <h2>{t.documents}</h2>
            <p>
              Choose a programme to see a practical preparation list.
              Requirements can vary by authority or lender.
            </p>
          </div>
        </div>

        <div className="scheme-checklist-tabs">
          {schemes.map((scheme) => (
            <button
              type="button"
              key={scheme.id}
              className={activeChecklist === scheme.id ? "active" : ""}
              onClick={() => setActiveChecklist(scheme.id)}
            >
              {scheme.name}
            </button>
          ))}
        </div>

        <div className="scheme-checklist-card">
          <div className="scheme-checklist-title">
            <div>
              <span className="page-eyebrow">YOUR PREPARATION LIST</span>
              <h3>{activeSchemeChecklist.title}</h3>
              <p>{activeSchemeChecklist.note}</p>
            </div>
            <div className="scheme-checklist-count">
              <strong>
                {activeChecks.length}/{activeSchemeChecklist.items.length}
              </strong>
              <span>{t.prepared}</span>
            </div>
          </div>

          <div className="scheme-check-progress">
            <div style={{ width: `${activeChecklistProgress}%` }} />
          </div>

          <div className="scheme-check-items">
            {activeSchemeChecklist.items.map((item) => (
              <label key={item} className="scheme-check-item">
                <input
                  type="checkbox"
                  checked={activeChecks.includes(item)}
                  onChange={() => toggleSchemeCheck(activeChecklist, item)}
                />
                <span>{item}</span>
              </label>
            ))}
          </div>

          <div className="scheme-application-steps">
            <h4>{t.application}</h4>
            <ol>
              {applicationSteps[activeChecklist].map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>

          <a
            className="scheme-primary-button scheme-checklist-link"
            href={activeScheme.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.official} ↗
          </a>
        </div>
      </section>

      <section className="schemes-section checklist-section">
        <div className="checklist-header">
          <div>
            <p className="page-eyebrow">GET PREPARED</p>
            <h2>General business document checklist</h2>
            <p>
              A general preparation list. The actual documents depend
              on the scheme and institution.
            </p>
          </div>

          <div className="checklist-progress">
            <strong>{checkedItems.length}/{totalChecklistItems}</strong>
            <span>items prepared</span>
          </div>
        </div>

        <div className="checklist-progress-track">
          <div style={{ width: `${progress}%` }} />
        </div>

        <div className="document-groups">
          {documentGroups.map((group) => (
            <div className="document-group" key={group.title}>
              <h3>{group.title}</h3>
              <div className="document-items">
                {group.items.map((item) => (
                  <label className="document-check-item" key={item}>
                    <input
                      type="checkbox"
                      checked={checkedItems.includes(item)}
                      onChange={() => toggleChecklistItem(item)}
                    />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        <p className="checklist-disclaimer">
          This is a general preparation checklist, not an official
          document requirement list. For Udyam registration, the
          official portal states that documents do not need to be
          uploaded. Lenders and other programmes may request different
          documents.
        </p>
      </section>

      <section className="schemes-help-card">
        <div>
          <p className="page-eyebrow">A QUICK REMINDER</p>
          <h2>Verify before you apply.</h2>
          <p>
            Scheme conditions, application procedures and lending
            decisions can change. Always use the official government
            portal or contact the relevant authority.
          </p>
          <span className="schemes-verified">
            Information checked: 18 December 2026
          </span>
        </div>
        <div className="schemes-help-symbol" aria-hidden="true">✓</div>
      </section>

      <footer className="schemes-footer">
        SakhiBiz AI provides general information and business-readiness
        guidance. It is not a government authority, lender or legal
        adviser. Listing a programme does not mean that an individual
        or business is eligible or guaranteed to receive support.
      </footer>
    </div>
  );
}

export default Schemes;