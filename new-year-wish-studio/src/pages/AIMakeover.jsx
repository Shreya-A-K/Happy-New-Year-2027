
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Upload,
  ImagePlus,
  X,
  Sparkles,
  Download,
} from "lucide-react";
import "../App.css";

function AIMakeover() {
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");
  const [style, setStyle] = useState("golden");
  const [format, setFormat] = useState("portrait");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!photo) {
      setPreview("");
      return;
    }

    const imageUrl = URL.createObjectURL(photo);
    setPreview(imageUrl);

    return () => URL.revokeObjectURL(imageUrl);
  }, [photo]);

  const handleUpload = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Please choose an image smaller than 10 MB.");
      return;
    }

    setPhoto(file);
  };

  const removePhoto = () => {
    setPhoto(null);
    setError("");
  };

  const styles = [
    { id: "golden", name: "Golden Celebration", emoji: "✨" },
    { id: "midnight", name: "Midnight Glam", emoji: "🌙" },
    { id: "winter", name: "Winter Sparkle", emoji: "❄️" },
    { id: "festive", name: "Festive Elegance", emoji: "🎉" },
  ];

  return (
    <div className="generator-page">
      <Link to="/" className="back-link">
        <ArrowLeft size={18} />
        Back to Home
      </Link>

      <header className="ai-header">
        <Sparkles size={32} />
        <h1>AI Makeover Studio</h1>
        <p>
          Turn your favourite photograph into a beautiful
          New Year portrait.
        </p>
      </header>

      <div className="ai-layout">
        <section className="ai-controls">
          <h2>01. Upload Your Photo</h2>

          <label className="upload-box">
            <Upload size={32} />
            <strong>Choose a photograph</strong>
            <span>JPG, PNG or WebP · Maximum 10 MB</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleUpload}
              hidden
            />
          </label>

          {error && <p className="ai-error">{error}</p>}

          {photo && (
            <div className="selected-photo">
              <span>{photo.name}</span>
              <button onClick={removePhoto} aria-label="Remove photo">
                <X size={18} />
              </button>
            </div>
          )}

          <div className="ai-section">
            <h2>02. Choose Your Makeover</h2>

            <div className="ai-style-options">
              {styles.map((item) => (
                <button
                  key={item.id}
                  className={style === item.id ? "selected" : ""}
                  onClick={() => setStyle(item.id)}
                >
                  <span>{item.emoji}</span>
                  {item.name}
                </button>
              ))}
            </div>
          </div>

          <div className="ai-section">
            <h2>03. Poster Format</h2>

            <div className="ai-format-options">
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
          </div>

          <button className="ai-generate-button" disabled={!photo}>
            <Sparkles size={18} />
            AI Makeover Coming Next
          </button>

          <p className="ai-note">
            Your selected photo is currently previewed locally.
            AI processing has not been connected yet.
          </p>
        </section>

        <section className="ai-preview-section">
          <h2>Live Preview</h2>

          <div className={`ai-preview-frame ${format}`}>
            {preview ? (
              <img src={preview} alt="Your uploaded portrait preview" />
            ) : (
              <div className="empty-preview">
                <ImagePlus size={48} />
                <p>Your portrait will appear here</p>
              </div>
            )}

            {preview && (
              <div className="preview-overlay">
                <Sparkles size={22} />
                <span>{styles.find((item) => item.id === style)?.name}</span>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default AIMakeover;
