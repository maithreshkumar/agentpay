import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAWIYKrrTWN7HcI17gA7biggkXPC5tFC44",
  authDomain: "agentpay-dea66.firebaseapp.com",
  projectId: "agentpay-dea66",
  storageBucket: "agentpay-dea66.firebasestorage.app",
  messagingSenderId: "625229588296",
  appId: "1:625229588296:web:a52d0cdaa858796f40357d",
  measurementId: "G-SFGP2QT2TB"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore and Auth
export const db = getFirestore(app);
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
