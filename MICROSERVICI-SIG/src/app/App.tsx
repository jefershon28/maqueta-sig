import { RouterProvider } from 'react-router';
import { router } from './routes';
import { ProcessMapProvider } from '../contexts/ProcessMapContext';
import { BPMProvider } from '../contexts/BPMContext';
import { DocumentLibraryProvider } from '../contexts/DocumentLibraryContext';
import { Toaster } from './components/ui/sonner';

export default function App() {
  return (
    <DocumentLibraryProvider>
      <ProcessMapProvider>
        <BPMProvider>
          <RouterProvider router={router} />
          <Toaster position="top-right" />
        </BPMProvider>
      </ProcessMapProvider>
    </DocumentLibraryProvider>
  );
}