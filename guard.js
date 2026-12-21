/* ===== Khakhu's Eye — auth gate + user chip (protected pages) ===== */

import { auth, db } from "./firebase-init.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const LANG_CHOSEN_KEY = "ks-lang-chosen";

// After each login the user must pick a language before using the site.
function chooseLanguage(user) {
  const dialog = document.getElementById("lang-dialog");
  const select = document.getElementById("lang");
  if (!dialog || !select || dialog.open) return;
  const chosen = () => localStorage.getItem(LANG_CHOSEN_KEY) === user.uid;
  if (chosen()) return;

  dialog.addEventListener("cancel", (e) => e.preventDefault());
  dialog.addEventListener("close", () => { if (!chosen()) dialog.showModal(); });
  dialog.querySelectorAll("[data-lang]").forEach((btn) =>
    btn.addEventListener("click", () => {
      select.value = btn.dataset.lang;
      select.dispatchEvent(new Event("change")); // script.js applies and saves it
      localStorage.setItem(LANG_CHOSEN_KEY, user.uid);
      dialog.close();
    })
  );
  dialog.showModal();
}

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    localStorage.removeItem(LANG_CHOSEN_KEY); // ask again at the next login
    location.replace("index.html");
    return;
  }
  document.querySelectorAll(".login-link").forEach((el) => (el.hidden = true));
  chooseLanguage(user);
  renderChip(user);
  fillAccount(user);
});

async function renderChip(user) {
  let name = user.displayName || "";
  try {
    const snap = await getDoc(doc(db, "users", user.uid));
    if (snap.exists()) name = snap.data().name || name;
  } catch { /* Firestore unreadable — fall back to auth name */ }
  if (!name) name = user.email.split("@")[0];

  document.querySelectorAll(".user-chip").forEach((chip) => {
    chip.hidden = false;
    const btn = chip.querySelector(".chip-btn");
    const avatar = chip.querySelector(".chip-avatar");
    const label = chip.querySelector(".chip-name");
    const emailEl = chip.querySelector(".chip-email");

    const first = name.trim().split(/\s+/)[0];
    if (label) label.textContent = first;
    if (emailEl) emailEl.textContent = user.email;
    if (avatar) {
      if (user.photoURL) {
        avatar.innerHTML = `<img src="${user.photoURL}" alt="" referrerpolicy="no-referrer">`;
      } else {
        avatar.textContent = name.trim().charAt(0).toUpperCase() || "U";
      }
    }

    btn?.addEventListener("click", (e) => {
      e.stopPropagation();
      chip.classList.toggle("open");
    });
    document.addEventListener("click", () => chip.classList.remove("open"));

    chip.querySelectorAll("[data-signout]").forEach((el) =>
      el.addEventListener("click", async (e) => {
        e.preventDefault();
        await signOut(auth);
        location.href = "index.html";
      })
    );
  });

  // Standalone sign-out links (e.g. mobile nav)
  document.querySelectorAll("a[data-signout]").forEach((el) =>
    el.addEventListener("click", async (e) => {
      e.preventDefault();
      await signOut(auth);
      location.href = "index.html";
    })
  );
}

// account.html: fill profile fields
async function fillAccount(user) {
  const card = document.getElementById("account-card");
  if (!card) return;
  let data = {};
  try {
    const snap = await getDoc(doc(db, "users", user.uid));
    if (snap.exists()) data = snap.data();
  } catch { /* ignore */ }

  const name = data.name || user.displayName || "—";
  card.querySelector("[data-acc=name]").textContent = name;
  card.querySelector("[data-acc=email]").textContent = user.email;
  card.querySelector("[data-acc=since]").textContent = user.metadata.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString("en-ZA", { year: "numeric", month: "long", day: "numeric" })
    : "—";
  const avatar = card.querySelector(".acc-avatar");
  if (user.photoURL) avatar.innerHTML = `<img src="${user.photoURL}" alt="" referrerpolicy="no-referrer">`;
  else avatar.textContent = name.trim().charAt(0).toUpperCase() || "U";

  card.querySelector("[data-signout]")?.addEventListener("click", async () => {
    await signOut(auth);
    location.href = "index.html";
  });
  card.hidden = false;
}
