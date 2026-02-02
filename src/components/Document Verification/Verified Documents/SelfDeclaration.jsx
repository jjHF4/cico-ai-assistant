import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const languages = [
  { value: "en", label: "English" },
  { value: "hi", label: "हिन्दी" },
  { value: "te", label: "తెలుగు" },
  { value: "ta", label: "தமிழ்" },
  { value: "ml", label: "മലയാളം" },
  { value: "or", label: "ଓଡ଼ିଆ" },
];

const termsByLanguage = {
  en: "By proceeding, I confirm that the information and documents provided are true to the best of my knowledge, and I agree to the terms and conditions of Rabinnson Hotels Pre Check-in.",
  hi: "आगे बढ़ने पर, मैं पुष्टि करता/करती हूँ कि प्रस्तुत की गई जानकारी और दस्तावेज़ मेरी पूरी जानकारी के अनुसार सही हैं, तथा मैं Rabinnson Hotels प्री चेक-इन की नियम एवं शर्तों से सहमत हूँ।",
  te: "కొనసాగించడానికి, నేను అందించిన సమాచారం మరియు పత్రాలు నా విజ్ఞానానికి నిజమని నిర్ధారిస్తాను మరియు Rabinnson Hotels Pre Check-in నిబంధనలు మరియు షరతులను అంగీకరిస్తాను.",
  ta: "தொடர விரும்பினால், வழங்கிய தகவல் மற்றும் ஆவணங்கள் என் அறிவிற்கு சரியானவை என உறுதிப்படுத்துகிறேன் மற்றும் Rabinnson Hotels Pre Check-in நிபந்தனைகள் மற்றும் விதிகளுடன் ஒத்துக்கொள்கிறேன்.",
  ml: "തുടരുന്നതിന്, ഞാൻ നൽകിയ വിവരങ്ങളും രേഖകളും എനിക്ക് അറിയാവുന്നത്ര ശരിയാണ് എന്ന് സ്ഥിരീകരിക്കുന്നു, കൂടാതെ Rabinnson Hotels Pre Check-inന്റെ നിബന്ധനകൾക്ക് ഞാൻ സമ്മതിക്കുന്നു.",
  or: "ଅଗ୍ରଗତି କରିବା ସହିତ, ମୁଁ ନିଶ୍ଚିତ କରେଉଛି ଯେ ଦିଆଯାଇଥିବା ସୂଚନା ଏବଂ ଡକ୍ୟୁମେଣ୍ଟମାନେ ମୋ ଜ୍ଞାନଅନୁସାରେ ସଠିକ୍‌, ଏବଂ ମୁଁ Rabinnson Hotels Pre Check-in ର ନିୟମ ଏବଂ ସର୍ତ୍ତାବଳିକୁ ସ୍ୱୀକାର କରେଉଛି।",
};

const agreeTextByLanguage = {
  en: "I agree to the above terms and conditions",
  hi: "मैं ऊपर दिए गए नियम और शर्तों से सहमत हूँ",
  te: "పై నిబంధనలు మరియు షరతులకు నేను అంగీకరిస్తున్నాను",
  ta: "மேலே குறிப்பிடப்பட்ட விதிகள் மற்றும் நிபந்தனைகளுக்கு நான் ஒப்புக்கொள்கிறேன்",
  ml: "മുകളിലുള്ള നിബന്ധനകൾക്കും ഞാൻ സമ്മതിക്കുന്നു",
  or: "ମୁଁ ଉପରି ଦିଆଯାଇଥିବା ନିୟମ ଓ ଶର୍ତ୍ତାବଳିକୁ ସ୍ୱୀକାର କରେଉଛି",
};

const customStyles = `
  .custom-checkbox {
    position: relative;
    display: inline-flex;
    align-items: center;
    cursor: pointer;
    font-size: 15px;
    user-select: none;
  }
  .custom-checkbox input[type="checkbox"] {
    opacity: 0;
    position: absolute;
    left: 0;
    top: 0;
    width: 22px;
    height: 22px;
    margin: 0;
    z-index: 2;
    cursor: pointer;
  }
  .custom-checkbox .checkmark {
    display: inline-block;
    width: 20px;
    height: 20px;
    border-radius: 5px;
    border: 2px solid #144aff;
    background: #fff;
    margin-right: 10px;
    box-sizing: border-box;
    transition: border-color 0.2s, background 0.2s;
    position: relative;
    z-index: 1;
  }
  .custom-checkbox input[type="checkbox"]:checked ~ .checkmark {
    background: #144aff;
    border-color: #144aff;
  }
  .custom-checkbox .checkmark:after {
    content: "";
    position: absolute;
    display: none;
    left: 5px;
    top: 1.5px;
    width: 6px;
    height: 11px;
    border: solid #fff;
    border-width: 0 2.5px 2.5px 0;
    border-radius: 1px;
    transform: rotate(45deg);
  }
  .custom-checkbox input[type="checkbox"]:checked ~ .checkmark:after {
    display: block;
  }
`;

const styles = {
  container: {
    width: "100%",
    height: "90vh", // changed from minHeight: 80vh
    display: "flex",
    marginTop: "3%",
    justifyContent: "center",
    background: "#f7f8fa",
  },
  card: {
    width: 410,
    height: "98%", // make card stretch full height
    background: "#fff",
    borderRadius: 15, // removed rounded edges to match top-bottom look
    boxShadow: "0 3px 19px #e1e4fd",
    display: "flex",
    flexDirection: "column",
    marginTop: 5,
    alignItems: "center",
    padding: "40px 30px 30px 30px",
  },
  header: {
    color: "#0B3870",
    fontWeight: 700,
    marginBottom: 18,
    fontSize: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: 500,
    color: "#184272",
    marginBottom: 7,
    alignSelf: "flex-start",
  },
  dropdown: {
    padding: "10px 12px",
    fontSize: 15,
    borderRadius: 8,
    border: "1px solid #c1d0eb",
    marginBottom: 22,
    width: "100%",
  },
  termsBox: {
    width: "100%",
    background: "#f8fbfd",
    borderRadius: 13,
    boxShadow: "0 1px 6px #ededed",
    color: "#333",
    fontSize: 15.2,
    padding: "18px 16px",
    flexGrow: 1, // allows it to expand
    textAlign: "left",
    overflowY: "auto", // scroll if text overflows
  },
  checkboxRow: {
    margin: "18px 0 14px 0",
  },
  button: {
    background: "#2176eb",
    color: "#fff",
    border: "none",
    padding: "13px 60px",
    borderRadius: 10,
    fontSize: 18,
    fontWeight: 700,
    cursor: "pointer",
    boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
    marginTop: 20,
  },
  buttonDisabled: {
    opacity: 0.5,
    cursor: "not-allowed",
  },
};

function SelfDeclaration() {
  const [selectedLang, setSelectedLang] = useState(languages[0].value);
  const [agreed, setAgreed] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!document.getElementById("custom-checkbox-styles")) {
      const styleTag = document.createElement("style");
      styleTag.id = "custom-checkbox-styles";
      styleTag.innerHTML = customStyles;
      document.head.appendChild(styleTag);
    }
  }, []);

  const handleNext = () => {
    navigate("/live-photo-capture");
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>Self Declaration</div>

        <div style={styles.label}>Select your preferred language:</div>
        <select
          value={selectedLang}
          onChange={(e) => setSelectedLang(e.target.value)}
          style={styles.dropdown}
        >
          {languages.map((lang) => (
            <option key={lang.value} value={lang.value}>
              {lang.label}
            </option>
          ))}
        </select>

        <div style={styles.termsBox}>
          {termsByLanguage[selectedLang]}
          <div style={styles.checkboxRow}>
            <label className="custom-checkbox">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
              />
              <span className="checkmark"></span>
              {agreeTextByLanguage[selectedLang]}
            </label>
          </div>
        </div>

        <button
          style={{
            ...styles.button,
            ...(agreed ? {} : styles.buttonDisabled),
          }}
          onClick={handleNext}
          disabled={!agreed}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default SelfDeclaration;
