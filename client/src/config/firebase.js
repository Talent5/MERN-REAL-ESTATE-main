// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey:import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "fir-turtorial-3273d.firebaseapp.com",

  projectId: "fir-turtorial-3273d",

  storageBucket: "fir-turtorial-3273d.appspot.com",

  messagingSenderId: "99491518231",

  appId: "1:99491518231:web:453c138c1de9467131c952",

  measurementId: "G-4DBGYETHN4"

};


// Initialize Firebase

export const app = initializeApp(firebaseConfig);