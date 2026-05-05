import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  // apiKey: 'SUA_API_KEY',
  // authDomain: 'SEU_AUTH_DOMAIN',
  // projectId: 'SEU_PROJECT_ID',
  // databaseURL: 'SUA_DATABASE_URL',
  // storageBucket: 'SEU_STORAGE_BUCKET',
  // messagingSenderId: 'SEU_MESSAGING_SENDER_ID',
  // appId: 'SEU_APP_ID',
};

const hasFirebaseConfig = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.databaseURL &&
    firebaseConfig.appId
);

let app = null;
let auth = null;
let db = null;

if (hasFirebaseConfig) {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getDatabase(app);
}

export { app, auth, db, hasFirebaseConfig };
