import { useAuth0 } from "@auth0/auth0-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser, socialLogin } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { loginWithPopup, getAccessTokenSilently } = useAuth0();
  const { refreshUser } = useAuth();
  const navigate = useNavigate();

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setError("");
    const payload = { email, password };
    console.debug("Login payload", payload);
    try {
      const { data } = await loginUser(payload);
      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("refresh_token", data.refresh_token);
      await refreshUser();
      navigate("/dashboard");
    } catch (err) {
      console.error("Login error", err.response?.status, err.response?.data || err.message);
      setError(err.response?.data?.detail || "Login failed");
    }
  };

  // Google / Facebook login via Auth0 Universal Login popup
  const handleSocialLogin = async (connection) => {
    setError("");
    try {
      await loginWithPopup({ authorizationParams: { connection } });
      const auth0Token = await getAccessTokenSilently();
      const { data } = await socialLogin(auth0Token);
      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("refresh_token", data.refresh_token);
      await refreshUser();
      navigate("/dashboard");
    } catch (err) {
      setError("Social login failed");
    }
  };

  return (
    <div className="page-center">
      <div className="auth-shell">
        <div className="auth-intro">
          <div>
            <h1>Welcome Back</h1>
            <p>Sign in to your account and continue shopping with MyStore.</p>
          </div>
          <div className="benefits">
            <div className="benefit-item">
              <span>1</span>
              <div>
                <strong>Fast login</strong>
                <p>Secure email and social login with Auth0.</p>
              </div>
            </div>
            <div className="benefit-item">
              <span>2</span>
              <div>
                <strong>Easy checkout</strong>
                <p>Access your cart and checkout in just a few clicks.</p>
              </div>
            </div>
            <div className="benefit-item">
              <span>3</span>
              <div>
                <strong>Shop confidently</strong>
                <p>Protected session tokens keep your account secure.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-form">
          <header>
            <h2>Login</h2>
            <p>Enter your email and password to access the dashboard.</p>
          </header>

          {error && <p style={{ color: "#dc2626", marginBottom: 16 }}>{error}</p>}

          <form onSubmit={handleEmailLogin} className="form-group">
            <input
              className="form-input"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              className="form-input"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button type="submit" className="primary-btn">Login</button>
          </form>

          <div style={{ margin: "24px 0", textAlign: "center", color: "var(--muted)" }}>
            OR
          </div>

          <button className="secondary-btn" onClick={() => handleSocialLogin("google-oauth2")}>Continue with Google</button>
          <button className="secondary-btn" onClick={() => handleSocialLogin("facebook")} style={{ marginTop: 12 }}>Continue with Facebook</button>

          <p className="action-note">
            Don&apos;t have an account? <Link to="/register">Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
