'use client';

import React, { ReactNode } from 'react';
import { initializeFirebase } from './index';
import { FirebaseProvider } from './provider';
import { firebaseConfig } from './config';

// This provider ensures that Firebase is only initialized once on the client
export function FirebaseClientProvider({ children }: { children: ReactNode }) {
  if (firebaseConfig.projectId === "PASTE_YOUR_PROJECT_ID_HERE") {
    return (
        <div className="h-screen w-full flex items-center justify-center bg-background text-foreground">
            <div className="text-center p-8 border rounded-lg shadow-lg max-w-md mx-4">
                <h1 className="text-2xl font-bold mb-4">Firebase Not Configured</h1>
                <p>Please add your Firebase project configuration to <code className="bg-muted px-1.5 py-1 rounded-md text-sm">src/firebase/config.ts</code> to connect your app.</p>
            </div>
        </div>
    );
  }
  const firebase = React.useMemo(() => initializeFirebase(), []);
  return <FirebaseProvider value={firebase}>{children}</FirebaseProvider>;
}
