'use client';
import { useState, useEffect, useMemo } from 'react';
import { collection, query, where, onSnapshot, type DocumentData, type FirestoreError } from 'firebase/firestore';
import { useFirestore } from '../provider';
import { errorEmitter } from '../error-emitter';
import { FirestorePermissionError } from '../errors';

export function useDocBySlug<T extends DocumentData>(collectionPath: string, slug: string) {
  const db = useFirestore();
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  const q = useMemo(() => query(collection(db, collectionPath), where('slug', '==', slug)), [db, collectionPath, slug]);

  useEffect(() => {
    if (!slug) {
        setLoading(false);
        setData(null);
        return;
    }
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const doc = snapshot.docs[0];
        setData({ id: doc.id, ...doc.data() } as unknown as T);
      } else {
        setData(null);
      }
      setLoading(false);
    }, (err) => {
      setError(err);
      setLoading(false);
      const permissionError = new FirestorePermissionError({
          path: `${collectionPath} where slug == ${slug}`,
          operation: 'list', // A query is a list operation
      }, err);
      errorEmitter.emit('permission-error', permissionError);
    });

    return () => unsubscribe();
  }, [q, slug, collectionPath]);

  return { data, loading, error };
}
