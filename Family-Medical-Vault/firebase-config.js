// Firebase Configuration - UPDATED WITH YOUR CREDENTIALS

const firebaseConfig = {
    apiKey: "AIzaSyBhhOkfICHXOohBz2F2SukInOWdRijsmzY",
    authDomain: "family-health-vault-169c2.firebaseapp.com",
    projectId: "family-health-vault-169c2",
    storageBucket: "family-health-vault-169c2.firebasestorage.app",
    messagingSenderId: "209069307346",
    appId: "1:209069307346:web:b4d55cfe71829ab603c40b",
    measurementId: "G-TRJ6WEJ3HL"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize Firebase Authentication
const auth = firebase.auth();
const googleProvider = new firebase.auth.GoogleAuthProvider();

console.log('✅ Firebase initialized successfully!');
console.log('✅ Project:', firebaseConfig.projectId);
console.log('✅ Ready for Google Sign-In');
