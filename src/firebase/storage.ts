'use client';

import { ref, uploadBytes, getDownloadURL, deleteObject, type FirebaseStorage } from 'firebase/storage';

export const uploadFile = async (storage: FirebaseStorage, file: File, path: string): Promise<string> => {
    const storageRef = ref(storage, path);
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;
};

export const deleteFileByUrl = async (storage: FirebaseStorage, url: string): Promise<void> => {
    const storageRef = ref(storage, url);
    await deleteObject(storageRef);
}
