"use client";

import { useState, FormEvent, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import Image from "next/image";
import "./login.css";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    document.body.classList.add("login-page");
    return () => document.body.classList.remove("login-page");
  }, []);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setErrorMsg("Forkert email eller adgangskode");
      return;
    }

    // ---------- AUTH OK ----------
    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;

    // Tjek om brugeren er kunde
    const { data: customer } = await supabase
      .from("customers")
      .select("id")
      .eq("id", user.id)
      .single();

    if (customer) {
      router.push("/customer/dashboard");
      return;
    }

    // Ellers → admin
    router.push("/dashboard");
  }

  return (
    <div className="login-container">

      {/* VENSTRE SIDE */}
      <div className="login-left">



        <h1 className="portal-title">
          Øresund Partners Intra
        </h1>

        {/* LOGIN KORT */}
        <div className="login-card">
          <form className="login-form" onSubmit={handleLogin}>
            <label>Email</label>
            <input
              type="email"
              required
              placeholder="E-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <label style={{ marginTop: 15 }}>Adgangskode</label>
            <input
              type="password"
              required
              placeholder="Adgangskode"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {errorMsg && (
              <p className="login-error">{errorMsg}</p>
            )}

            <button className="login-btn">Log ind</button>
          </form>
        </div>
      </div>

      {/* HØJRE SIDE */}
      <div className="login-right">
        <Image
          src="/login-bg.png"
          alt="Login side image"
          fill
          className="right-image"
        />
      </div>
    </div>
  );
}
