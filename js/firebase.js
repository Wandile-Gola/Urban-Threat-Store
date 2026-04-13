// firebase.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-analytics.js";
import { getFirestore, 
  collection, 
  getDocs 
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAdgKn-gMxUQX1-EI1d8ujp_GLYiotURmg",
  authDomain: "urbanthreadsstore-46a28.firebaseapp.com",
  projectId: "urbanthreadsstore-46a28",
  storageBucket: "urbanthreadsstore-46a28.firebasestorage.app",
  messagingSenderId: "137509748242",
  appId: "1:137509748242:web:ccfbab1d5dfe76e587a2cb",
  measurementId: "G-KFPR60RGYM"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const db = getFirestore(app);
export const auth = getAuth(app);