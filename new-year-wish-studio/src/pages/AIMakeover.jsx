import { Link } from "react-router-dom";
import { ArrowLeft, Sparkles } from "lucide-react";

function AIMakeover() {
  return (
    <div className="generator-page">
      <Link to="/" className="back-link">
        <ArrowLeft size={18} /> Back to Home
      </Link>

      <div className="generator-content">
        <Sparkles size={40} />
        <h1>AI Makeover Studio</h1>
        <p>
          Transform your favourite photo into a beautiful New Year portrait.
        </p>

        <div className="coming-soon">
          <h2>Upload your photo</h2>
          <p>Our AI makeover experience is coming next!</p>
        </div>
      </div>
    </div>
  );
}

export default AIMakeover;