/* ===== Khakhu's Eye — shared Firebase setup ===== */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-analytics.js";

const firebaseConfig = {
  apiKey: "AIzaSyDT4POXTdBaTiuXGxGimceTFHHWE69OtMc",
  authDomain: "khakhus-eye.firebaseapp.com",
  projectId: "khakhus-eye",
  storageBucket: "khakhus-eye.firebasestorage.app",
  messagingSenderId: "257749037644",
  appId: "1:257749037644:web:796d7531089b24b6d63ae9",
  measurementId: "G-N56ZCFGZPM",
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
getAnalytics(app);
