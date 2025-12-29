
import { useState, useEffect } from 'react';
import { doc, getDoc, collection, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase/client';
import { dictionaries, Locale } from '../lib/i18n/dictionaries';
import { GRID_FEATURES_DATA } from '../constants';
import { GridFeature } from '../types';

export const useLandingContent = (locale: Locale) => {
  const [content, setContent] = useState<any>(dictionaries[locale]);
  const [gridFeatures, setGridFeatures] = useState<GridFeature[]>(GRID_FEATURES_DATA[locale]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        setLoading(true);
        // 1. Fetch main landing content
        const docRef = doc(db, 'siteContent', 'landing');
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data[locale]) {
            setContent(data[locale]);
          }
        }

        // 2. Fetch specific grid features from Firestore
        const collectionName = `gridFeatures_${locale}`;
        const querySnapshot = await getDocs(collection(db, collectionName));
        
        if (!querySnapshot.empty) {
          const fetchedFeatures: GridFeature[] = [];
          querySnapshot.forEach((doc) => {
            fetchedFeatures.push(doc.data() as GridFeature);
          });
          // Ensure ordering matches if needed, or just set
          setGridFeatures(fetchedFeatures);
        }
      } catch (error) {
        console.warn('Firestore fetch failed, using local constants.', error);
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, [locale]);

  return { content, gridFeatures, loading };
};
