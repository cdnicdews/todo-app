import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyACU7Zyh0EFBkVYTOcRVdbgLb4lvZIMans",
  authDomain: "todo-practice-d99f8.firebaseapp.com",
  projectId: "todo-practice-d99f8",
  storageBucket: "todo-practice-d99f8.firebasestorage.app",
  messagingSenderId: "1023195710085",
  appId: "1:1023195710085:web:5b8fd4c2559c56df6edfec"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

export {};