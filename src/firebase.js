import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Replace with the actual Firebase config provided by the user
const firebaseConfig = {
  apiKey: "AIzaSyBr6ZRnAvDK61trS2eoVkbqQQL6j72Y6AE",
  authDomain: "mani-hastkala-free.firebaseapp.com",
  projectId: "mani-hastkala-free",
  storageBucket: "mani-hastkala-free.firebasestorage.app",
  messagingSenderId: "282329701537",
  appId: "1:282329701537:web:04f8ca85d9a119144924e0",
  measurementId: "G-W4R5N355TC"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
