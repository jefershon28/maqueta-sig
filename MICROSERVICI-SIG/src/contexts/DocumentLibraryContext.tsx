import { createContext, useContext, useState, ReactNode } from 'react';
import { Document, mockDocuments } from '../data/mockData';

interface DocumentLibraryContextType {
  documents: Document[];
  addDocument: (document: Document) => void;
  updateDocument: (documentId: string, updates: Partial<Document>) => void;
  deleteDocument: (documentId: string) => void;
  getDocument: (documentId: string) => Document | undefined;
  getApprovedDocuments: () => Document[];
}

const DocumentLibraryContext = createContext<DocumentLibraryContextType | undefined>(undefined);

export function DocumentLibraryProvider({ children }: { children: ReactNode }) {
  const [documents, setDocuments] = useState<Document[]>([...mockDocuments]);

  const addDocument = (document: Document) => {
    setDocuments(prev => [...prev, document]);
  };

  const updateDocument = (documentId: string, updates: Partial<Document>) => {
    setDocuments(prev =>
      prev.map(doc => (doc.id === documentId ? { ...doc, ...updates } : doc))
    );
  };

  const deleteDocument = (documentId: string) => {
    setDocuments(prev => prev.filter(doc => doc.id !== documentId));
  };

  const getDocument = (documentId: string) => {
    return documents.find(doc => doc.id === documentId);
  };

  const getApprovedDocuments = () => {
    return documents.filter(doc => doc.status === 'approved');
  };

  return (
    <DocumentLibraryContext.Provider
      value={{
        documents,
        addDocument,
        updateDocument,
        deleteDocument,
        getDocument,
        getApprovedDocuments,
      }}
    >
      {children}
    </DocumentLibraryContext.Provider>
  );
}

export function useDocumentLibrary() {
  const context = useContext(DocumentLibraryContext);
  if (!context) {
    throw new Error('useDocumentLibrary must be used within DocumentLibraryProvider');
  }
  return context;
}
