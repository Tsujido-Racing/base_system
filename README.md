# 管理システム

発注品と受注品を管理するWebアプリケーションです。

## 機能

### 受注品管理
- 発注者、品名、パーツリスト、見積書、納期、計測日、カップリング予定日の管理
- 検索機能
- CRUD操作（作成、読み取り、更新、削除）

### 発注品管理
- 品名、発注日、納品予定日、状況（発注前、待ち、発注済、納品済）の管理
- 受注品との関連付け
- 支払い必要フラグ
- 検索機能
- CRUD操作

### 支払い待ちリスト
- 支払いが必要な発注品を自動的にピックアップ
- 納品予定日順で表示

## セットアップ

### 1. Firebaseプロジェクトの作成

1. [Firebase Console](https://console.firebase.google.com/)にアクセス
2. 新しいプロジェクトを作成
3. Firestore Databaseを有効化
4. プロジェクト設定からWebアプリを追加
5. 設定情報（apiKey、authDomainなど）をコピー

### 2. Firebase設定の適用

`firebase-config.js`ファイルを開き、以下の値を実際のFirebaseプロジェクトの設定値に置き換えてください：

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_AUTH_DOMAIN",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_STORAGE_BUCKET",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

### 3. Firestoreセキュリティルールの設定

Firebase ConsoleでFirestore Databaseのセキュリティルールを設定してください。開発中は以下のルールを使用できます（本番環境では適切な認証を追加してください）：

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

**注意**: 上記のルールは誰でも読み書きできるため、本番環境では適切な認証とセキュリティルールを設定してください。

### 4. Netlifyへのデプロイ

1. [Netlify](https://www.netlify.com/)にアカウントを作成
2. 新しいサイトを作成
3. GitHubリポジトリを接続するか、ドラッグ&ドロップでファイルをアップロード
4. ビルド設定は不要（静的サイトのため）
5. デプロイが完了すると、URLが発行されます

## ファイル構成

```
.
├── index.html          # メインHTMLファイル
├── styles.css          # スタイルシート
├── app.js              # アプリケーションロジック
├── firebase-config.js  # Firebase設定
├── netlify.toml        # Netlify設定
└── README.md           # このファイル
```

## 使用方法

1. ブラウザで`index.html`を開く（ローカル開発時）
2. または、Netlifyにデプロイ後、提供されたURLにアクセス
3. 「受注品管理」タブで受注品を登録・管理
4. 「発注品管理」タブで発注品を登録・管理
5. 「支払い待ちリスト」タブで支払いが必要な項目を確認

## 注意事項

- Firebaseの設定値を必ず実際のプロジェクトの値に置き換えてください
- 本番環境では適切なFirestoreセキュリティルールを設定してください
- ブラウザの開発者ツールでエラーがないか確認してください

