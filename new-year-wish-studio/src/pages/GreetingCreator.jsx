
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Download, Heart } from "lucide-react";
import { toPng } from "html-to-image";
import "../App.css";

function GreetingCreator() {
  const [recipient, setRecipient] = useState("Dear Friend");
  const [sender, setSender] = useState("Your Name");
  const [message, setMessage] = useState(
    "May this New Year bring you happiness, success and beautiful memories!"
  );
  const [template, setTemplate] = useState("gold");
  const [font, setFont] = useState("playfair");
  const [format, setFormat] = useState("portrait");

    const formats = {
    status: {
        name: "WhatsApp Status",
        width: 1080,
        height: 1920,
        previewHeight: 817.78,
    },
    portrait: {
        name: "Instagram Portrait",
        width: 1080,
        height: 1350,
        previewHeight: 575,
    },
    square: {
        name: "Square Post",
        width: 1080,
        height: 1080,
        previewHeight: 460,
    },
    };


    
    const downloadGreeting = async () => {
        const card = document.getElementById("greeting-card");
        const selectedFormat = formats[format];

        try {
            const dataUrl = await toPng(card, {
            cacheBust: true,
            pixelRatio: 1,
            backgroundColor: "#080d1b",

            width: selectedFormat.width,
            height: selectedFormat.height,

            style: {
                width: `${selectedFormat.width}px`,
                height: `${selectedFormat.height}px`,
                maxWidth: "none",
                minWidth: `${selectedFormat.width}px`,
                minHeight: `${selectedFormat.height}px`,
                margin: "0",
                padding:
                format === "square"
                    ? "56px"
                    : format === "status"
                    ? "90px"
                    : "70px",
                aspectRatio: "auto",
                boxSizing: "border-box",
                flexShrink: "0",
            },
            });

            const link = document.createElement("a");
            link.download = `new-year-greeting-${format}.png`;
            link.href = dataUrl;
            link.click();
        } catch (error) {
            console.error("Greeting download failed:", error);
            alert("Unable to download greeting.");
        }
    };



  return (
    <div className="generator-page">
      <Link to="/" className="back-link">
        <ArrowLeft size={18} /> Back to Home
      </Link>

      <div className="greeting-layout">
        <section className="greeting-editor">
          <h1>Create Your Greeting</h1>
          <p>Make a personalised New Year wish for someone special.</p>

          <label>Recipient's Name</label>
          <input
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="Enter recipient's name"
          />

          <label>Your Name</label>
          <input
            value={sender}
            onChange={(e) => setSender(e.target.value)}
            placeholder="Enter your name"
          />

          <label>Your Message</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows="4"
            maxLength={250}
            placeholder="Write your New Year wish..."
          />

          <label>Choose a Template</label>
          
        <div className="template-options">
        {[
            { id: "gold", name: "Golden", emoji: "✨" },
            { id: "midnight", name: "Midnight", emoji: "🌙" },
            { id: "rose", name: "Rose", emoji: "🌹" },
            { id: "emerald", name: "Emerald", emoji: "💚" },
            { id: "lavender", name: "Lavender", emoji: "💜" },
        ].map((item) => (
            <button
            key={item.id}
            className={template === item.id ? "selected" : ""}
            onClick={() => setTemplate(item.id)}
            >
            {item.emoji} {item.name}
            </button>
        ))}
        </div>


        <label>Choose Font</label>
        <div className="template-options">
        <button
            className={font === "playfair" ? "selected" : ""}
            onClick={() => setFont("playfair")}
        >
            Elegant
        </button>

        <button
            className={font === "sans" ? "selected" : ""}
            onClick={() => setFont("sans")}
        >
            Modern
        </button>

        <button
            className={font === "serif" ? "selected" : ""}
            onClick={() => setFont("serif")}
        >
            Classic
        </button>
        </div>

        <label>Choose Output Format</label>

        <div className="format-options">
        <button
            className={format === "status" ? "selected" : ""}
            onClick={() => setFormat("status")}
        >
            Story / Status
            <span>9:16</span>
        </button>

        <button
            className={format === "portrait" ? "selected" : ""}
            onClick={() => setFormat("portrait")}
        >
            Portrait
            <span>4:5</span>
        </button>

        <button
            className={format === "square" ? "selected" : ""}
            onClick={() => setFormat("square")}
        >
            Square
            <span>1:1</span>
        </button>
        </div>



          <button className="download-button" onClick={downloadGreeting}>
            <Download size={18} /> Download Greeting
          </button>
        </section>

        <section className="preview-section">
          <h2>Live Preview</h2>

            <div
            id="greeting-card"
            className={`greeting-card ${template} font-${font} ${format}`}
            style={{
                aspectRatio: `${formats[format].width} / ${formats[format].height}`,
            }}
            >
          
            <Heart size={30} />
            <p className="greeting-eyebrow">A NEW BEGINNING</p>
            <h2>Happy New Year</h2>
            <h3>{recipient || "Dear Friend"}</h3>

            <div className="greeting-divider" />

            <p className="greeting-message">
              {message || "Wishing you a wonderful year ahead!"}
            </p>

            <p className="greeting-sender">
              With love, <strong>{sender || "Your Name"}</strong>
            </p>

            <span className="greeting-year">2027</span>
          </div>
        </section>
      </div>
    </div>
  );
}

export default GreetingCreator;
