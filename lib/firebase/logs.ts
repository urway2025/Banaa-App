
import { collection, addDoc, doc, updateDoc, serverTimestamp, increment } from 'firebase/firestore';
import { db } from './client';

export interface SiteLogEntry {
  projectId: string;
  status: string;
  photo: string;
  note_en: string;
  note_ar: string;
}

export const submitSiteUpdate = async (data: SiteLogEntry) => {
  try {
    // 1. Add the log entry
    const logRef = await addDoc(collection(db, 'siteLogs'), {
      ...data,
      date: new Date().toLocaleDateString('en-GB'), // Simplified for display
      createdAt: serverTimestamp()
    });

    // 2. Increment project progress slightly (simulation of progress jump)
    const projectRef = doc(db, 'activeProjects', data.projectId);
    await updateDoc(projectRef, {
      progress: increment(5)
    });

    return logRef.id;
  } catch (error) {
    console.error('Error submitting site update:', error);
    throw error;
  }
};
