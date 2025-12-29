
import { collection, addDoc, serverTimestamp, query, where, onSnapshot, doc, deleteDoc, getDocs } from 'firebase/firestore';
import { db, auth } from './client';

export interface MaterialInquiry {
  id?: string;
  projectId: string;
  uid: string;
  materialId: string;
  name_en: string;
  name_ar: string;
  price: number;
  supplier_en: string;
  supplier_ar: string;
  createdAt?: any;
}

export const addToMaterialInquiry = async (projectId: string, material: any) => {
  const user = auth.currentUser;
  if (!user) throw new Error('Auth required');

  const inquiryRef = collection(db, 'materialInquiries');
  
  // Check if already in cart
  const q = query(inquiryRef, where('uid', '==', user.uid), where('materialId', '==', material.id));
  const existing = await getDocs(q);
  if (!existing.empty) return;

  await addDoc(inquiryRef, {
    projectId,
    uid: user.uid,
    materialId: material.id,
    name_en: material.name_en,
    name_ar: material.name_ar,
    price: material.price,
    supplier_en: material.supplier_en,
    supplier_ar: material.supplier_ar,
    createdAt: serverTimestamp()
  });
};

export const removeFromMaterialInquiry = async (inquiryId: string) => {
  await deleteDoc(doc(db, 'materialInquiries', inquiryId));
};

export const submitFinalInquiry = async (projectId: string) => {
  const user = auth.currentUser;
  if (!user) return;

  // Simulate bulk notification to suppliers
  const q = query(collection(db, 'materialInquiries'), where('uid', '==', user.uid));
  const snapshot = await getDocs(q);
  
  // In a real app, we would move these to a 'submittedOrders' collection
  console.log(`Submitting ${snapshot.size} materials for project ${projectId}`);
};
