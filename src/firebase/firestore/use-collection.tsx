'use client';
import { useState, useEffect } from 'react';
import {
  collection,
  onSnapshot,
  type DocumentData,
  type FirestoreError,
  type Query,
  type CollectionReference,
} from 'firebase/firestore';
import { useFirestore } from '../provider';
import { errorEmitter } from '../error-emitter';
import { FirestorePermissionError } from '../errors';

export function useCollection<T extends DocumentData>(queryOrPath: string | Query | null) {
  const db = useFirestore();
  const [data, setData] = useState<T[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  useEffect(() => {
    if (!queryOrPath) {
      setData(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    const query = typeof queryOrPath === 'string' ? collection(db, queryOrPath) : queryOrPath;

    const unsubscribe = onSnapshot(
      query,
      (snapshot) => {
        const docs = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as unknown as T));
        setData(docs);
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
        const ref = query as CollectionReference | Query;
        const path = 'path' in ref ? ref.path : 'converter' in ref ? 'Query' : 'unknown';

        const permissionError = new FirestorePermissionError({
            path: path,
            operation: 'list',
        }, err);
        errorEmitter.emit('permission-error', permissionError);
      }
    );

    return () => unsubscribe();
  }, [db, queryOrPath]); // This depends directly on the query object passed in.

  return { data, loading, error };
}
