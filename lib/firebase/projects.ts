
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from './client';

export interface ProjectInquiry {
  name: string;
  phone: string;
  type: string;
  location: string;
  plotSize: string;
  locale: string;
}

export const createProjectInquiry = async (data: ProjectInquiry) => {
  const user = auth.currentUser;
  console.log('Attempting to save project inquiry to Firestore:', data);
  try {
    const docRef = await addDoc(collection(db, 'projects'), {
      ...data,
      uid: user?.uid || 'anonymous',
      status: 'new',
      createdAt: serverTimestamp(),
    });
    console.log('Project inquiry saved successfully! Document ID:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error saving project inquiry to Firestore. Check your Security Rules:', error);
    throw error;
  }
};
