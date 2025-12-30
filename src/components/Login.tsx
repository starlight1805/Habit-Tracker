import { signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { auth } from "../firebase";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useEffect } from "react";

export default function Login() {
  const navigate = useNavigate();
  const user = useAuth();

  /* 🔁 If already logged in, redirect */
  useEffect(() => {
    if (user) {
      navigate("/productivity", { replace: true });
    }
  }, [user, navigate]);

  const loginWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);

      // ✅ redirect immediately after login
      navigate("/productivity", { replace: true });
    } catch (err) {
      console.error("Login failed", err);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 overflow-hidden">

      {/* ===== BACKGROUND BLOBS ===== */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-white/20 rounded-full blur-3xl" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-white/20 rounded-full blur-3xl" />

      {/* ===== LOGIN CARD ===== */}
      <div className="relative z-10 w-full max-w-md px-6">
        <div className="bg-white/15 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl p-10 text-center">

          {/* BRAND */}
          <h1
            onClick={() => navigate("/")}
            className="cursor-pointer text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent mb-3"
          >
            HabitFlow
          </h1>

          <p className="text-blue-100 mb-8 text-sm">
            Your personal system for discipline & consistency
          </p>

          {/* MESSAGE */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">
              Welcome back 👋
            </h2>
            <p className="text-blue-100 text-sm leading-relaxed">
              Sign in with Google to access your private habit dashboard,
              goals, and analytics.
            </p>
          </div>

          {/* GOOGLE BUTTON */}
          <button
            onClick={loginWithGoogle}
            className="w-full flex items-center justify-center gap-3 bg-white text-slate-800 py-3.5 rounded-xl font-semibold shadow-xl hover:shadow-2xl hover:-translate-y-0.5 transition-all"
          >
            <GoogleIcon />
            Continue with Google
          </button>

          {/* FOOT NOTE */}
          <p className="mt-6 text-xs text-blue-100/80 leading-relaxed">
            We never post anything on your behalf. <br />
            Your data stays private and tied to your Google account.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ================= GOOGLE ICON ================= */

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48">
      <path
        fill="#FFC107"
        d="M43.6 20.4H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 8 2.9l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.6z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 16 19 12 24 12c3 0 5.8 1.1 8 2.9l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.6 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 10-2 13.6-5.3l-6.3-5.3c-2 1.5-4.6 2.6-7.3 2.6-5.3 0-9.7-3.3-11.3-8l-6.5 5c3.3 6.5 10 11 17.8 11z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.4H42V20H24v8h11.3c-1.1 3.1-3.4 5.6-6.3 7.3l6.3 5.3C38.5 37.7 44 32.3 44 24c0-1.3-.1-2.7-.4-3.6z"
      />
    </svg>
  );
}
