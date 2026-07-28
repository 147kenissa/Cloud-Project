import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, enableMultiTabIndexedDbPersistence } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAsHsp2jp7IIk2w--gQ7rngmIWjlyg88OI",
  authDomain: "cloud-project-7c583.firebaseapp.com",
  projectId: "cloud-project-7c583",
  storageBucket: "cloud-project-7c583.firebasestorage.app",
  messagingSenderId: "976984315532",
  appId: "1:976984315532:web:5868fe757f4cfccf578da9"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Enable offline persistence
enableMultiTabIndexedDbPersistence(db).catch((err) => {
  if (err.code === 'failed-precondition') {
    console.warn('Multiple tabs open, persistence can only be enabled in one tab at a a time.');
  } else if (err.code === 'unimplemented') {
    console.warn('The current browser does not support all of the features required to enable persistence');
  }
});

export const googleProvider = new GoogleAuthProvider();
