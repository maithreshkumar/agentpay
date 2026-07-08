import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCqZfFoCFs_oYvF0sVEoMi7tKGUk0oOnno",
  authDomain: "nimble-rhythm-5wh20.firebaseapp.com",
  projectId: "nimble-rhythm-5wh20",
  storageBucket: "nimble-rhythm-5wh20.firebasestorage.app",
  messagingSenderId: "624230193714",
  appId: "1:624230193714:web:860125bb3907550774fa2b"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore with custom databaseId and Auth
export const db = getFirestore(app, "ai-studio-aipaymentfirewal-53253c28-d541-47cb-a51f-1b8df2d5696a");
export const auth = getAuth(app);

// Initialize Analytics conditionally to prevent crashes in iframe sandbox environments
let analytics: any = null;
isSupported().then((supported) => {
  if (supported) {
    analytics = getAnalytics(app);
  }
}).catch((err) => {
  console.warn("Firebase Analytics is not supported in this environment:", err);
});

export { app, analytics };
