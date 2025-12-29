
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from './client';

export interface DesignSession {
  style: string;
  plotSize: number;
  luxuryLevel: string;
  estimate: number;
  aiBrief: string;
  locale: string;
}

export const saveDesignSession = async (data: DesignSession) => {
  const user = auth.currentUser;
  try {
    const docRef = await addDoc(collection(db, 'designSessions'), {
      ...data,
      uid: user?.uid || 'anonymous',
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    console.error('Error saving design session:', error);
    throw error;
  }
};
