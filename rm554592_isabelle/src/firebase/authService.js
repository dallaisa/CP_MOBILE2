import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { auth, hasFirebaseConfig } from './config';

function mockUserCredential(email) {
  return {
    user: {
      email,
      uid: 'usuario-demo',
    },
  };
}

export async function registerUser(email, password) {
  if (!hasFirebaseConfig || !auth) {
    return mockUserCredential(email);
  }

  return createUserWithEmailAndPassword(auth, email, password);
}

export async function loginUser(email, password) {
  if (!hasFirebaseConfig || !auth) {
    return mockUserCredential(email);
  }

  return signInWithEmailAndPassword(auth, email, password);
}

export async function resetUserPassword(email) {
  if (!hasFirebaseConfig || !auth) {
    return true;
  }

  return sendPasswordResetEmail(auth, email);
}
