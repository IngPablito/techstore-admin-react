// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCti3AR6Tzg-c_wsXy5vbPpoXgtmWRmvq0",
  authDomain: "techstore-360-app.firebaseapp.com",
  projectId: "techstore-360-app",
  storageBucket: "techstore-360-app.firebasestorage.app",
  messagingSenderId: "1037950436448",
  appId: "1:1037950436448:web:094d438796b29621c0af05"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);