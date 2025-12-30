import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const user = useAuth();
  const navigate = useNavigate();

  /* ================= PWA INSTALL LOGIC ================= */
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [canInstall, setCanInstall] = useState(false);

  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setCanInstall(true);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setCanInstall(false);
  };

  /* ================= CTA LOGIC ================= */
  const handleCTA = () => {
    if (user) {
      navigate("/productivity");
    } else {
      navigate("/login");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 text-white overflow-hidden">

      {/* ================= NAV ================= */}
      <header className="relative z-10 max-w-7xl mx-auto px-6 py-6 flex justify-between items-center">
        <h1
          onClick={() => navigate("/")}
          className="cursor-pointer text-2xl font-extrabold tracking-tight bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent"
        >
          HabitFlow
        </h1>

        <div className="flex gap-3">
          {canInstall && (
            <button
              onClick={handleInstall}
              className="border border-white/40 px-4 py-2 rounded-xl hover:bg-white/10 transition"
            >
              Install App
            </button>
          )}

          <button
            onClick={handleCTA}
            className="bg-white text-indigo-700 font-semibold px-5 py-2.5 rounded-xl shadow-lg hover:shadow-2xl hover:-translate-y-0.5 transition-all"
          >
            Access Habit Tracker
          </button>
        </div>
      </header>

      {/* ================= HERO ================= */}
      <main className="relative max-w-7xl mx-auto px-6 pt-20 pb-40">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">

          {/* LEFT CONTENT */}
          <div className="relative z-10">
            <span className="inline-block mb-6 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur text-sm tracking-wide">
              Your Personal Discipline OS
            </span>

            <h2 className="text-5xl md:text-6xl font-extrabold leading-tight mb-8">
              Build Consistency. <br />
              Track Discipline. <br />
              <span className="text-blue-200">Improve Daily.</span>
            </h2>

            <p className="text-blue-100 text-lg md:text-xl mb-10 max-w-xl">
              HabitFlow is a focused habit-tracking system that helps you stay
              consistent, set realistic goals, and visualize progress —
              without noise, distractions, or social pressure.
            </p>

            <div className="flex flex-wrap gap-4">
              <button
                onClick={handleCTA}
                className="bg-white text-indigo-700 font-semibold px-8 py-4 rounded-2xl shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all"
              >
                Get Started
              </button>

              {canInstall && (
                <button
                  onClick={handleInstall}
                  className="border border-white/40 px-8 py-4 rounded-2xl hover:bg-white/10 transition"
                >
                  Install App
                </button>
              )}
            </div>
          </div>

          {/* RIGHT VISUAL CARD */}
          <div className="relative">
            <div className="absolute -inset-6 bg-white/10 blur-3xl rounded-full" />

            <div className="relative bg-white/10 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/20">
              <ul className="space-y-6 text-blue-50 text-lg">
                <FeatureLine text="Daily habit tracking with checkboxes" />
                <FeatureLine text="Goal-based analytics per habit" />
                <FeatureLine text="Monthly & yearly progress visibility" />
                <FeatureLine text="Google login · fully private" />
                <FeatureLine text="Mobile-first & distraction-free" />
              </ul>
            </div>
          </div>
        </div>
      </main>

      {/* ================= FEATURES ================= */}
      <section id="features" className="relative bg-white text-slate-800 py-28">
        <div className="max-w-7xl mx-auto px-6">

          <h3 className="text-4xl md:text-5xl font-extrabold text-center mb-6">
            Why HabitFlow?
          </h3>

          <p className="text-center text-slate-500 max-w-2xl mx-auto mb-20">
            Designed for people who value discipline, clarity, and long-term growth —
            not streak vanity or social comparison.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <FeatureCard
              title="Simple by Design"
              desc="No feeds, no likes, no noise. Just habits, goals, and consistency."
              icon={<CheckIcon />}
            />
            <FeatureCard
              title="Analytics that Matter"
              desc="Understand progress per habit with clean charts and percentages."
              icon={<ChartIcon />}
            />
            <FeatureCard
              title="Private & Secure"
              desc="Your data is scoped to your Google account. Nobody else sees it."
              icon={<LockIcon />}
            />
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="bg-slate-900 py-12 text-center text-slate-400 text-sm">
        © {new Date().getFullYear()} HabitFlow · Built for focus, discipline & clarity
      </footer>
    </div>
  );
}

/* ================= SMALL COMPONENTS ================= */

function FeatureLine({ text }: { text: string }) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-1 text-green-300">✔</span>
      <span>{text}</span>
    </li>
  );
}

function FeatureCard({
  title,
  desc,
  icon,
}: {
  title: string;
  desc: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="group bg-slate-50 rounded-3xl p-8 shadow hover:shadow-2xl hover:-translate-y-1 transition-all">
      <div className="mb-4 text-indigo-600">{icon}</div>
      <h4 className="text-xl font-semibold mb-3">{title}</h4>
      <p className="text-slate-600 leading-relaxed">{desc}</p>
    </div>
  );
}

/* ================= SVG ICONS ================= */

function CheckIcon() {
  return (
    <svg width="32" height="32" fill="none" viewBox="0 0 24 24">
      <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg width="32" height="32" fill="none" viewBox="0 0 24 24">
      <path d="M4 19h16M7 16V9M12 16V5M17 16v-7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="32" height="32" fill="none" viewBox="0 0 24 24">
      <rect x="4" y="11" width="16" height="9" rx="2" stroke="currentColor" strokeWidth="2.2" />
      <path d="M8 11V7a4 4 0 018 0v4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
