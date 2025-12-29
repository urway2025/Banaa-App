
import { collection, addDoc, serverTimestamp, query, where, onSnapshot, doc, deleteDoc, getDocs } from 'firebase/firestore';
import { db, auth } from './client';

export interface MaterialOrder {
  id?: string;
  projectId: string;
  uid: string;
  materialName_en: string;
  materialName_ar: string;
  supplier_en: string;
  supplier_ar: string;
  price: number;
  status: 'processing' | 'dispatched' | 'transit' | 'delivered';
  eta: string;
  createdAt: any;
}

export const createMaterialOrder = async (projectId: string, material: any) => {
  const user = auth.currentUser;
  if (!user) throw new Error('Auth required');

  const orderRef = collection(db, 'materialOrders');
  
  // Simulation of ETA logic
  const etas = ['24hrs', '48hrs', 'Today 6PM', 'Next Monday'];
  const randomEta = etas[Math.floor(Math.random() * etas.length)];

  await addDoc(orderRef, {
    projectId,
    uid: user.uid,
    materialName_en: material.name_en,
    materialName_ar: material.name_ar,
    supplier_en: material.supplier_en,
    supplier_ar: material.supplier_ar,
    price: material.price,
    status: 'processing',
    eta: randomEta,
    createdAt: serverTimestamp()
  });
};

export const listenToOrders = (uid: string, callback: (orders: MaterialOrder[]) => void) => {
  // Removed orderBy to fix Firestore failed-precondition error (missing composite index)
  const q = query(collection(db, 'materialOrders'), where('uid', '==', uid));
  return onSnapshot(q, (snapshot) => {
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MaterialOrder));
    // Sort client-side instead of in query
    data.sort((a, b) => {
      const timeA = a.createdAt?.seconds || 0;
      const timeB = b.createdAt?.seconds || 0;
      return timeB - timeA;
    });
    callback(data);
  });
};
