
import { collection, addDoc, serverTimestamp, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { db, auth } from './client';

export interface BOQItem {
  id: string;
  type: 'division' | 'oi' | 'tas'; // New field to categorize items
  divisionNumber: string; // e.g. "03", "OI", "TAS"
  divisionName: string; // e.g. "Concrete", "Optional Items"
  sectionCode?: string;  // e.g. "033000"
  sectionName?: string;  // e.g. "Cast in Place Concrete"
  sectionNameAr?: string; // e.g. "خرسانة مصبوبة"
  itemCode: string;     // e.g. "A", "B"
  desc_en: string;
  desc_ar: string;
  qty: number;
  unit: string;
  rate: number;
}

export interface BOQDocument {
  id?: string;
  uid: string;
  designSessionId: string;
  totalEstimate: number;
  items: BOQItem[];
  createdAt: any;
}

export const saveProjectBOQ = async (data: Omit<BOQDocument, 'uid' | 'createdAt'>) => {
  const user = auth.currentUser;
  if (!user) throw new Error('Auth required');

  const boqRef = collection(db, 'projectBOQs');
  const docRef = await addDoc(boqRef, {
    ...data,
    uid: user.uid,
    createdAt: serverTimestamp()
  });
  return docRef.id;
};

export const getLatestBOQ = async (): Promise<BOQDocument | null> => {
  const user = auth.currentUser;
  if (!user) return null;

  const q = query(collection(db, 'projectBOQs'), where('uid', '==', user.uid));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  
  // Return the most recent one
  const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as BOQDocument));
  return docs.sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds)[0];
};
