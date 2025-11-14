// Firebase設定
// 注意: 実際のFirebaseプロジェクトの設定値に置き換えてください

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

// Firebase設定オブジェクト
// 実際のFirebaseプロジェクトの設定値に置き換えてください
const firebaseConfig = {
    apiKey: "AIzaSyDkhiYhXlcNpWoploYkpX1xuuQ2Xz-vRMs",
    authDomain: "base-system-151a0.firebaseapp.com",
    projectId: "base-system-151a0",
    storageBucket: "base-system-151a0.firebasestorage.app",
    messagingSenderId: "333213413090",
    appId: "1:333213413090:web:04ca73f791a63c3840b8bb",
    measurementId: "G-FW290TPHRE"
  };

// Firebase初期化
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// グローバルにエクスポート
window.db = db;

