export class FirestorePermissionError extends Error {
    public readonly context: SecurityRuleContext;
    public readonly originalError?: Error;

    constructor(context: SecurityRuleContext, originalError?: Error) {
        const baseMessage = `FirestoreError: Missing or insufficient permissions: The following request was denied by Firestore Security Rules:\n${JSON.stringify(context, null, 2)}`;
        
        // Append original error message if it exists and contains useful info
        const extraMessage = originalError?.message ? `\n\nOriginal Firebase Error:\n${originalError.message}` : '';
        
        super(baseMessage + extraMessage);
        this.name = 'FirestorePermissionError';
        this.context = context;
        this.originalError = originalError;
    }
}

export type SecurityRuleContext = {
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  requestResourceData?: any;
};
