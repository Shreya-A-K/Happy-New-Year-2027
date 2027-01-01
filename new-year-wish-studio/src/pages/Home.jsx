import {
  Sparkles,
  ImagePlus,
  Heart,
  ShieldCheck,
} from "lucide-react";

import { Link } from "react-router-dom";

import "../App.css";

function Home() {
  return (
    <div className="app">
      <nav className="navbar">
        <div className="logo">
          <Sparkles size={24} />
          <span>WishStudio</span>
        </div>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#create">Create</a>
          <a href="#about">About</a>
        </div>
      </nav>

      <main>
        <section className="hero" id="home">
          <span className="eyebrow">
            A LITTLE MAGIC FOR A NEW BEGINNING
          </span>

          <h1>
            Make every wish
            <br />
            <span>memorable.</span>
          </h1>

          <p>
            Create beautiful New Year greetings and
            personalised AI makeover posters.
            Your memories, your creativity.
          </p>

          <a className="primary-btn" href="#create">
            Create your wish <Sparkles size={18} />
          </a>
        </section>

        <section className="create-section" id="create">
          <div className="section-heading">
            <span className="eyebrow">YOUR CREATIVE SPACE</span>

            <h2>How would you like to celebrate?</h2>

            <p>Choose an experience to get started.</p>
          </div>

          <div className="mode-grid">
            <article className="mode-card">
              <div className="mode-icon">
                <ImagePlus size={30} />
              </div>

              <span className="mode-number">
                01 / AI EXPERIENCE
              </span>

              <h3>AI Makeover Poster</h3>

              <p>
                Transform your photograph into a stunning
                festive portrait with AI-generated styling.
              </p>

              <Link to="/ai-makeover" className="create-button">
                Create Your Poster
              </Link>
            </article>

            <article className="mode-card">
              <div className="mode-icon">
                <Heart size={30} />
              </div>

              <span className="mode-number">
                02 / PERSONAL TOUCH
              </span>

              <h3>Personalised Greeting</h3>

              <p>
                Send heartfelt New Year wishes to the
                people who make your life special.
              </p>

              <Link to="/greeting-creator" className="create-button">
                Create Your Greeting
              </Link>
            </article>

          </div>
        </section>

        <section className="about-section" id="about">
          <ShieldCheck size={32} />

          <h2>Your photos stay yours.</h2>

          <p>
            AI Makeover Poster and Personalised Greetings run on-device in
            your browser. Character Studio uploads only for generation and
            permanently deletes source photos within 10 minutes.
          </p>
        </section>
      </main>

      <footer>
        <span>✦ WishStudio · Made with love</span>
        <span>Celebrate every new beginning.</span>
      </footer>
    </div>
  );
}

export default Home;