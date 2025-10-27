import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics } from 'firebase/analytics';
import { getStorage } from 'firebase/storage';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyCK_2nCStOJCM4hLzHBqOGY6zGW0a_tnDE",
  authDomain: "jagasudar-ef56e.firebaseapp.com",
  projectId: "jagasudar-ef56e",
  storageBucket: "jagasudar-ef56e.firebasestorage.app",
  messagingSenderId: "893514284935",
  appId: "1:893514284935:web:2a3a38fe0ef6bbe8965d22",
  measurementId: "G-3L4GXH5DX0"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const analytics = getAnalytics(app);
export const storage = getStorage(app);
export const realtimeDb = getDatabase(app);

export default app;