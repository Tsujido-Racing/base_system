// Firebase設定テンプレート
// このファイルをコピーして firebase-config.js として保存し、
// 実際のFirebaseプロジェクトの設定値に置き換えてください

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

// Firebase設定オブジェクト
// Firebase Console > プロジェクト設定 > 全般 > マイアプリ > Webアプリの設定から取得
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Firebase初期化
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// グローバルにエクスポート
window.db = db;

