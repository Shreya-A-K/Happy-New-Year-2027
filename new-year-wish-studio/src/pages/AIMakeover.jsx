import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  createMakeoverImage,
  FONT_OPTIONS,
  WISH_OPTIONS,
} from "../services/imageProcessor";
import { checkDeviceCapability } from "../services/deviceCapability";
import {
  ArrowLeft,
  Upload,
  X,
  Sparkles,
  Download,
} from "lucide-react";
import "../App.css";

function AIMakeover({ initialMode = "photo" }) {
    const [mode, setMode] = useState(initialMode);
  const [photo, setPhoto] = useState(null);
  const [style, setStyle] = useState("golden");
  const [format, setFormat] = useState("portrait");
  const [font, setFont] = useState("classic");
  const [wish, setWish] = useState("classic");
  const [customWish, setCustomWish] = useState("");
  const [generatedImage, setGeneratedImage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");

  const [deviceCapability, setDeviceCapability] = useState({
    checking: true,
    supported: false,
    reason: "",
  });

  // Detect device capability
  useEffect(() => {
    setMode(initialMode);
    setGeneratedImage(null);
    setError("");
    let active = true;

    const detectDevice = async () => {
      try {
        const result = await checkDeviceCapability();

        if (active) {
          setDeviceCapability({
            checking: false,
            ...result,
          });
        }
      } catch {
        if (active) {
          setDeviceCapability({
            checking: false,
            supported: false,
            reason: "Unable to check device compatibility.",
          });
        }
      }
    };

    detectDevice();

    return () => {
      active = false;
    };
  }, [initialMode]);

  // Release generated image URL when changed or unmounted
  useEffect(() => {

    return () => {
      if (generatedImage) {
        URL.revokeObjectURL(generatedImage);
      }
    };
  }, [generatedImage]);

  // Memoize uploaded preview URL so style/font/wish clicks don't recreate it
  const preview = useMemo(() => {
    if (!photo) return "";
    return URL.createObjectURL(photo);
  }, [photo]);

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const clearGeneratedImage = () => {
    setGeneratedImage(null);
  };

  const handleUpload = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please select a JPG, PNG or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Please choose an image smaller than 10 MB.");
      event.target.value = "";
      return;
    }

    setPhoto(file);
    clearGeneratedImage();
  };

  const handleGenerate = async () => {
    if (!photo || isProcessing) return;

    if (wish === "custom" && !customWish.trim()) {
      setError("Please enter a custom New Year wish.");
      return;
    }

    try {
      setIsProcessing(true);
      setError("");
      clearGeneratedImage();

      const result = await createMakeoverImage(
        photo,
        style,
        format,
        font,
        wish,
        customWish
      );

      setGeneratedImage(result);
    } catch (err) {
      console.error("MAKEOVER ERROR:", err);
      setError(err.message || "Unable to process this image.");
    } finally {
      setIsProcessing(false);
    }
  };

  const removePhoto = () => {
    setPhoto(null);
    clearGeneratedImage();
    setError("");
  };

  const styles = [
    { id: "golden", name: "Golden Celebration", emoji: "✨" },
    { id: "midnight", name: "Midnight Glam", emoji: "🌙" },
    { id: "rose", name: "Rose Elegance", emoji: "🌹" },
    { id: "emerald", name: "Emerald Celebration", emoji: "🎉" },
  ];

  const changeStyle = (newStyle) => {
    setStyle(newStyle);
    clearGeneratedImage();
  };

  const changeFormat = (newFormat) => {
    setFormat(newFormat);
    clearGeneratedImage();
  };

  const changeFont = (newFont) => {
    setFont(newFont);
    clearGeneratedImage();
  };

  const changeWish = (newWish) => {
    setWish(newWish);
    setError("");
    clearGeneratedImage();
  };

  const isCustomWishMissing = wish === "custom" && !customWish.trim();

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
              disabled={isProcessing}
              hidden
            />
          </label>

          {error && <p className="ai-error">{error}</p>}

          {photo && (
            <div className="selected-photo">
              <span>{photo.name}</span>
              <button
                onClick={removePhoto}
                aria-label="Remove photo"
                disabled={isProcessing}
              >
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
                  onClick={() => changeStyle(item.id)}
                  disabled={isProcessing}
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
                onClick={() => changeFormat("status")}
                disabled={isProcessing}
              >
                Story / Status
                <span>9:16</span>
              </button>

              <button
                className={format === "portrait" ? "selected" : ""}
                onClick={() => changeFormat("portrait")}
                disabled={isProcessing}
              >
                Portrait
                <span>4:5</span>
              </button>

              <button
                className={format === "square" ? "selected" : ""}
                onClick={() => changeFormat("square")}
                disabled={isProcessing}
              >
                Square
                <span>1:1</span>
              </button>
            </div>
          </div>

          <div className="ai-section">
            <h2>04. Font Style</h2>

            <div className="ai-style-options">
              {Object.entries(FONT_OPTIONS).map(([id, item]) => (
                <button
                  key={id}
                  className={font === id ? "selected" : ""}
                  onClick={() => changeFont(id)}
                  disabled={isProcessing}
                  style={{ fontFamily: item.titleFont }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="ai-section">
            <h2>05. New Year Wish</h2>

            <div className="ai-style-options">
              {Object.entries(WISH_OPTIONS).map(([id, item]) => (
                <button
                  key={id}
                  className={wish === id ? "selected" : ""}
                  onClick={() => changeWish(id)}
                  disabled={isProcessing}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {wish === "custom" && (
              <div className="ai-custom-wish">
                <input
                  type="text"
                  maxLength={48}
                  placeholder="Type your custom New Year wish..."
                  value={customWish}
                  onChange={(e) => {
                    setCustomWish(e.target.value);
                    setError("");
                    clearGeneratedImage();
                  }}
                  disabled={isProcessing}
                />
                <span>{customWish.length}/48</span>
              </div>
            )}
          </div>

          <button
            className="ai-generate-button"
            onClick={handleGenerate}
            disabled={!photo || isProcessing || isCustomWishMissing}
          >
            {isProcessing
              ? "Creating makeover..."
              : "Generate makeover"}
          </button>

          <p className="ai-note">
            Processed entirely in your browser — your photo is never
            uploaded anywhere.
          </p>
        </section>

        <section className="ai-preview-section">
          <h2>Live Preview</h2>

          {photo && (
            <div className="ai-preview-frame">
              <img
                src={preview}
                alt="Uploaded portrait"
                className="uploaded-preview"
              />
            </div>
          )}

          {generatedImage && (
            <div className="generated-result">
                <div className={`ai-preview-frame ${format}`}>
                <img
                    src={generatedImage}
                    alt="Generated New Year makeover"
                    className="uploaded-preview"
                />
                </div>

                <a
                href={generatedImage}
                download="new-year-makeover.jpg"
                className="download-btn"
                >
                <Download size={18} />
                Download Image
                </a>
            </div>
            )}

          {deviceCapability.checking ? (
            <div className="ai-device-status">
              Checking device compatibility...
            </div>
          ) : deviceCapability.supported ? (
            <div className="ai-device-status ai-device-supported">
              <strong>On-device GPU available</strong>
              <p>WebGPU is available in this browser.</p>
            </div>
          ) : (
            <div className="ai-device-status ai-device-fallback">
              <strong>Creative makeover mode available</strong>
              <p>{deviceCapability.reason}</p>
              <p>Your photo can still be enhanced locally.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default AIMakeover;