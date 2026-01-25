'use client';
import { useState, useEffect, useMemo } from 'react';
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

export function useCollection<T extends DocumentData>(queryOrPath: string | Query) {
  const db = useFirestore();
  const [data, setData] = useState<T[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  const queryRef = useMemo(() => {
    if (typeof queryOrPath === 'string') {
      return collection(db, queryOrPath);
    }
    return queryOrPath;
  }, [db, queryOrPath]);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      queryRef,
      (snapshot) => {
        const docs = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as T));
        setData(docs);
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
        const ref = queryRef as CollectionReference | Query;
        const path = 'path' in ref ? ref.path : 'converter' in ref ? 'Query' : 'unknown';

        const permissionError = new FirestorePermissionError({
            path: path,
            operation: 'list',
        }, err);
        errorEmitter.emit('permission-error', permissionError);
      }
    );

    return () => unsubscribe();
  }, [queryRef]);

  return { data, loading, error };
}
