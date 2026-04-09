import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { Process, processes as initialProcesses } from '../data/mockData';

interface ProcessMapContextType {
  processes: Process[];
  isEditMode: boolean;
  setIsEditMode: (mode: boolean) => void;
  addProcess: (process: Process) => void;
  updateProcess: (id: string, updates: Partial<Process>) => void;
  deleteProcess: (id: string) => void;
  resetToDefault: () => void;
}

const ProcessMapContext = createContext<ProcessMapContextType | undefined>(undefined);

const STORAGE_KEY = 'sig-process-map-data';

export function ProcessMapProvider({ children }: { children: ReactNode }) {
  const [processes, setProcesses] = useState<Process[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return initialProcesses;
      }
    }
    return initialProcesses;
  });

  const [isEditMode, setIsEditMode] = useState(false);

  // Auto-save to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(processes));
  }, [processes]);

  const addProcess = (process: Process) => {
    setProcesses(prev => [...prev, process]);
  };

  const updateProcess = (id: string, updates: Partial<Process>) => {
    setProcesses(prev =>
      prev.map(proc => (proc.id === id ? { ...proc, ...updates } : proc))
    );
  };

  const deleteProcess = (id: string) => {
    setProcesses(prev => prev.filter(proc => proc.id !== id));
  };

  const resetToDefault = () => {
    setProcesses(initialProcesses);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <ProcessMapContext.Provider
      value={{
        processes,
        isEditMode,
        setIsEditMode,
        addProcess,
        updateProcess,
        deleteProcess,
        resetToDefault,
      }}
    >
      {children}
    </ProcessMapContext.Provider>
  );
}

export function useProcessMap() {
  const context = useContext(ProcessMapContext);
  if (!context) {
    throw new Error('useProcessMap must be used within ProcessMapProvider');
  }
  return context;
}
