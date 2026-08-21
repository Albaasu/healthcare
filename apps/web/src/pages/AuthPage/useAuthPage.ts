import { useState } from "react";
import { supabase } from "../../lib/supabase";

export function useAuthPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  function toggleMode() {
    setMode((m) => (m === "login" ? "signup" : "login"));
    setError("");
    setInfo("");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (!data.session) {
          // Email confirmation is required before a session is issued.
          setInfo("確認メールを送信しました。メール内のリンクを開いてからログインしてください。");
          setMode("login");
        }
      }
      // A successful sign-in/sign-up updates the Supabase client's session;
      // App/useSession.ts listens via supabase.auth.onAuthStateChange and reacts to it.
    } catch (err) {
      setError(err instanceof Error ? err.message : "通信に失敗しました。もう一度お試しください。");
    } finally {
      setLoading(false);
    }
  }

  return { mode, toggleMode, email, setEmail, password, setPassword, error, info, loading, submit };
}
