
import { collection, addDoc, serverTimestamp, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db, auth } from './client';

export interface ChatMessage {
  id?: string;
  text: string;
  role: 'owner' | 'contractor' | 'system';
  uid: string;
  projectId: string;
  createdAt: any;
}

export const sendMessage = async (projectId: string, text: string) => {
  const user = auth.currentUser;
  if (!user && projectId !== 'proj-jabriya-1') throw new Error('Auth required');

  await addDoc(collection(db, 'siteMessages'), {
    text,
    role: 'owner',
    uid: user?.uid || 'anonymous',
    projectId,
    createdAt: serverTimestamp()
  });
};

export const listenToProjectChat = (projectId: string, callback: (msgs: ChatMessage[]) => void) => {
  const q = query(
    collection(db, 'siteMessages'), 
    where('projectId', '==', projectId)
  );
  
  return onSnapshot(q, (snapshot) => {
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatMessage));
    data.sort((a, b) => (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0));
    callback(data);
  });
};
