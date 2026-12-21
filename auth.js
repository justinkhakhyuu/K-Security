/* ===== Khakhu's Eye — auth pages ===== */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-analytics.js";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDT4POXTdBaTiuXGxGimceTFHHWE69OtMc",
  authDomain: "khakhus-eye.firebaseapp.com",
  projectId: "khakhus-eye",
  storageBucket: "khakhus-eye.firebasestorage.app",
  messagingSenderId: "257749037644",
  appId: "1:257749037644:web:796d7531089b24b6d63ae9",
  measurementId: "G-N56ZCFGZPM",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
getAnalytics(app);

const SETUP_MSG =
  "Sign-in isn't enabled yet — we're setting it up. Need help? WhatsApp us on 082 306 6977.";

const AUTH_ERRORS = {
  "auth/invalid-credential": "Wrong email or password.",
  "auth/user-not-found": "No account with that email.",
  "auth/wrong-password": "Wrong email or password.",
  "auth/email-already-in-use": "That email already has an account — try logging in.",
  "auth/weak-password": "Password is too weak — use at least 6 characters.",
  "auth/invalid-email": "That email address doesn't look right.",
  "auth/too-many-requests": "Too many attempts — wait a bit and try again.",
};
const friendly = (err) => AUTH_ERRORS[err?.code] || err?.message || "Something went wrong.";

const menuBtn = document.getElementById("menu-btn");
const mobileNav = document.getElementById("mobile-nav");
menuBtn?.addEventListener("click", () => {
  const open = mobileNav.hidden;
  mobileNav.hidden = !open;
  menuBtn.setAttribute("aria-expanded", String(open));
});
mobileNav?.addEventListener("click", (e) => {
  if (e.target.tagName === "A") {
    mobileNav.hidden = true;
    menuBtn.setAttribute("aria-expanded", "false");
  }
});

document.querySelectorAll(".pass-toggle").forEach((btn) => {
  btn.addEventListener("click", () => {
    const input = btn.parentElement.querySelector("input");
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    btn.textContent = show ? "Hide" : "Show";
    btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
  });
});

function showMsg(el, text, ok = false) {
  el.textContent = text;
  el.hidden = false;
  el.classList.toggle("ok", ok);
}

// Already signed in? Skip the login/register pages.
if (auth) onAuthStateChanged(auth, (user) => {
  if (user) location.href = "home.html";
});

// Creates users/{uid} profile doc on first sign-in (idempotent).
async function ensureProfile(user, name) {
  const ref = doc(db, "users", user.uid);
  if (!(await getDoc(ref)).exists()) {
    await setDoc(ref, {
      name: name || user.displayName || "",
      email: user.email,
      createdAt: serverTimestamp(),
    });
  }
}

// "Continue with Google" — works on both login and register pages.
document.querySelectorAll(".google-btn").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const msg = document.getElementById("login-msg") || document.getElementById("register-msg");
    if (!auth) return showMsg(msg, SETUP_MSG);
    btn.disabled = true;
    try {
      const { user } = await signInWithPopup(auth, new GoogleAuthProvider());
      await ensureProfile(user);
      location.href = "home.html";
    } catch (err) {
      if (err?.code !== "auth/popup-closed-by-user") showMsg(msg, friendly(err));
      btn.disabled = false;
    }
  });
});

const loginForm = document.getElementById("login-form");
loginForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("login-msg");
  const f = loginForm.elements;
  const email = f.email.value.trim();
  const password = f.password.value;

  if (!email || !password) return showMsg(msg, "Please enter your email and password.");
  if (!loginForm.checkValidity()) return showMsg(msg, "Please enter a valid email and password (min. 6 characters).");
  if (!auth) return showMsg(msg, SETUP_MSG);

  const btn = loginForm.querySelector('button[type="submit"]');
  btn.disabled = true;
  try {
    await signInWithEmailAndPassword(auth, email, password);
    location.href = "home.html";
  } catch (err) {
    showMsg(msg, friendly(err));
    btn.disabled = false;
  }
});

document.getElementById("forgot-link")?.addEventListener("click", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("login-msg");
  const email = loginForm.elements.email.value.trim();
  if (!email) return showMsg(msg, 'Enter your email first, then click "Forgot your password?".');
  if (!auth) return showMsg(msg, SETUP_MSG);
  try {
    await sendPasswordResetEmail(auth, email);
    showMsg(msg, "Password reset email sent — check your inbox.", true);
  } catch (err) {
    showMsg(msg, friendly(err));
  }
});

const registerForm = document.getElementById("register-form");
registerForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("register-msg");
  const f = registerForm.elements;
  const name = f.name.value.trim();
  const email = f.email.value.trim();
  const password = f.password.value;

  if (!registerForm.checkValidity()) return showMsg(msg, "Please fill in all fields correctly (password min. 6 characters).");
  if (password !== f.confirm.value) return showMsg(msg, "Passwords don't match.");
  if (!auth) return showMsg(msg, SETUP_MSG);

  const btn = registerForm.querySelector('button[type="submit"]');
  btn.disabled = true;
  try {
    const { user } = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(user, { displayName: name });
    await ensureProfile(user, name);
    location.href = "home.html";
  } catch (err) {
    showMsg(msg, friendly(err));
    btn.disabled = false;
  }
});
