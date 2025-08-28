// src/App.tsx
import React, { useState } from "react";
import QuizInterface from "./components/QuizInterface";
import Dashboard from "./components/Dashboard";
import AdminDashboard from "./components/AdminDashboard";
import AuthForm from "./components/AuthForm";
import { ApiUser } from "./types";
import { clearAuth } from "./lib/api";
import logo from "./assets/logo.jpg";

<img src={logo} alt="Emdad by elm" className="h-16 w-auto" />


type View = "quiz" | "dashboard" | "admin";

export default function App() {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [view, setView] = useState<View>("quiz"); // default = quiz
  const [showLogin, setShowLogin] = useState(false);
  const [error, setError] = useState<string>("");

  const handleAuthed = (u: ApiUser) => {
    // Only admins may pass beyond quiz
    if (!u.is_admin) {
      setError("Only admins can log in here.");
      // immediately clear any stored auth state to keep the app public
      try { clearAuth(); } catch {}
      setUser(null);
      setShowLogin(false);
      setView("quiz");
      // auto-hide message after a bit (optional)
      setTimeout(() => setError(""), 3000);
      return;
    }
    setUser(u);
    setShowLogin(false);
    setError("");
    setView("dashboard"); // send admin to dashboard after login
  };

  const handleSignOut = () => {
    try { clearAuth(); } catch {}
    setUser(null);
    setView("quiz");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <nav className="bg-white shadow-lg border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <img src={logo} alt="Emdad by elm" className="h-16 w-auto" />
          {/* Right side controls */}
          <div className="flex items-center gap-3">
            {/* Always let anyone go to Quiz */}
            <button
              onClick={() => setView("quiz")}
              className={`px-3 py-2 rounded-md text-sm font-medium ${
                view === "quiz" ? "bg-blue-100 text-blue-700" : "text-gray-600 hover:text-gray-800"
              }`}
            >
              Quiz
            </button>

            {/* Admin-only controls */}
            {user?.is_admin ? (
              <>
                <button
                  onClick={() => setView("dashboard")}
                  className={`px-3 py-2 rounded-md text-sm font-medium ${
                    view === "dashboard" ? "bg-blue-100 text-blue-700" : "text-gray-600 hover:text-gray-800"
                  }`}
                >
                  Dashboard
                </button>

                <button
                  onClick={() => setView("admin")}
                  className={`px-3 py-2 rounded-md text-sm font-medium ${
                    view === "admin" ? "bg-blue-100 text-blue-700" : "text-gray-600 hover:text-gray-800"
                  }`}
                >
                  Admin
                </button>

                <div className="flex items-center gap-2 ml-2">
                  <span className="text-sm text-gray-700">{user.email}</span>
                  <button
                    onClick={handleSignOut}
                    className="bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-md text-sm font-medium transition-colors"
                  >
                    Sign Out
                  </button>
                </div>
              </>
            ) : (
              // Single Admin Login button when not logged in as admin
              <button
                onClick={() => setShowLogin(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-md text-sm font-medium transition-colors"
                aria-label="Admin Login"
              >
                Admin Login
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Inline dismissible error (e.g., non-admin attempted login) */}
      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
          <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-md">
            {error}
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Default: Public Quiz */}
        {view === "quiz" && <QuizInterface />}

        {/* Admin-only views (hard-guard) */}
        {view === "dashboard" && user?.is_admin && (
          <Dashboard user={user} setCurrentView={setView as any} />
        )}
        {view === "admin" && user?.is_admin && <AdminDashboard />}
      </main>

      {/* Simple modal for admin login */}
      {showLogin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Admin Login</h2>
              <button
                onClick={() => setShowLogin(false)}
                className="text-gray-500 hover:text-gray-700"
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            {/* AuthForm should call onAuthed(user) after successful login */}
            <AuthForm onAuthed={handleAuthed} />
          </div>
        </div>
      )}
    </div>
  );
}
