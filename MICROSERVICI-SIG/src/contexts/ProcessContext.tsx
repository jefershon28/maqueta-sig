import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { Activity, processDetails } from '../data/mockData';

interface Connection {
  id: string;
  from: string;
  to: string;
}

interface ProcessContextType {
  processId: string;
  activities: Activity[];
  swimlanes: string[];
  connections: Connection[];
  isEditMode: boolean;
  setIsEditMode: (mode: boolean) => void;
  loadProcess: (processId: string) => void;
  addActivity: (activity: Activity) => void;
  updateActivity: (id: string, updates: Partial<Activity>) => void;
  deleteActivity: (id: string) => void;
  moveActivity: (id: string, position: { x: number; y: number }, swimlane: string) => void;
  addSwimlane: (name: string) => void;
  deleteSwimlane: (name: string) => void;
  updateSwimlane: (oldName: string, newName: string) => void;
  addConnection: (from: string, to: string) => void;
  deleteConnection: (id: string) => void;
  exportDiagram: () => string;
  importDiagram: (data: string) => void;
  resetToDefault: () => void;
}

const ProcessContext = createContext<ProcessContextType | undefined>(undefined);

const STORAGE_PREFIX = 'sig-process-editor-';

interface ProcessProviderProps {
  children: ReactNode;
  initialProcessId?: string;
}

export function ProcessProvider({ children, initialProcessId = 'default' }: ProcessProviderProps) {
  const [processId, setProcessId] = useState(initialProcessId);
  
  const getProcessData = useCallback((id: string) => processDetails[id] || processDetails['default'], []);
  
  const [activities, setActivities] = useState<Activity[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_PREFIX}${initialProcessId}`);
    if (saved) {
      try {
        const data = JSON.parse(saved);
        return data.activities || (processDetails[initialProcessId] || processDetails['default']).activities;
      } catch {
        return (processDetails[initialProcessId] || processDetails['default']).activities;
      }
    }
    return (processDetails[initialProcessId] || processDetails['default']).activities;
  });

  const [swimlanes, setSwimlanes] = useState<string[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_PREFIX}${initialProcessId}`);
    if (saved) {
      try {
        const data = JSON.parse(saved);
        return data.swimlanes || (processDetails[initialProcessId] || processDetails['default']).swimlanes;
      } catch {
        return (processDetails[initialProcessId] || processDetails['default']).swimlanes;
      }
    }
    return (processDetails[initialProcessId] || processDetails['default']).swimlanes;
  });

  const [connections, setConnections] = useState<Connection[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_PREFIX}${initialProcessId}`);
    if (saved) {
      try {
        const data = JSON.parse(saved);
        return data.connections || (processDetails[initialProcessId] || processDetails['default']).connections;
      } catch {
        return (processDetails[initialProcessId] || processDetails['default']).connections;
      }
    }
    return (processDetails[initialProcessId] || processDetails['default']).connections;
  });

  const [isEditMode, setIsEditMode] = useState(false);

  useEffect(() => {
    const data = {
      activities,
      swimlanes,
      connections,
    };
    localStorage.setItem(`${STORAGE_PREFIX}${processId}`, JSON.stringify(data));
  }, [activities, swimlanes, connections, processId]);

  const loadProcess = useCallback((newProcessId: string) => {
    setProcessId(newProcessId);
    
    const saved = localStorage.getItem(`${STORAGE_PREFIX}${newProcessId}`);
    const processData = processDetails[newProcessId] || processDetails['default'];
    
    if (saved) {
      try {
        const data = JSON.parse(saved);
        setActivities(data.activities || processData.activities);
        setSwimlanes(data.swimlanes || processData.swimlanes);
        setConnections(data.connections || processData.connections);
      } catch {
        setActivities(processData.activities);
        setSwimlanes(processData.swimlanes);
        setConnections(processData.connections);
      }
    } else {
      setActivities(processData.activities);
      setSwimlanes(processData.swimlanes);
      setConnections(processData.connections);
    }
  }, []);

  const addActivity = useCallback((activity: Activity) => {
    setActivities(prev => [...prev, activity]);
  }, []);

  const updateActivity = useCallback((id: string, updates: Partial<Activity>) => {
    setActivities(prev =>
      prev.map(act => (act.id === id ? { ...act, ...updates } : act))
    );
  }, []);

  const deleteActivity = useCallback((id: string) => {
    setActivities(prev => prev.filter(act => act.id !== id));
    setConnections(prev => prev.filter(conn => conn.from !== id && conn.to !== id));
  }, []);

  const moveActivity = useCallback((id: string, position: { x: number; y: number }, swimlane: string) => {
    setActivities(prev =>
      prev.map(act =>
        act.id === id ? { ...act, position, swimlane } : act
      )
    );
  }, []);

  const addSwimlane = useCallback((name: string) => {
    setSwimlanes(prev => {
      if (!prev.includes(name)) {
        return [...prev, name];
      }
      return prev;
    });
  }, []);

  const deleteSwimlane = useCallback((name: string) => {
    setSwimlanes(prev => prev.filter(lane => lane !== name));
    setActivities(prev => prev.filter(act => act.swimlane !== name));
  }, []);

  const updateSwimlane = useCallback((oldName: string, newName: string) => {
    setSwimlanes(prev => prev.map(lane => (lane === oldName ? newName : lane)));
    setActivities(prev =>
      prev.map(act =>
        act.swimlane === oldName ? { ...act, swimlane: newName } : act
      )
    );
  }, []);

  const addConnection = useCallback((from: string, to: string) => {
    const id = `${from}-${to}`;
    setConnections(prev => {
      if (!prev.find(conn => conn.from === from && conn.to === to)) {
        return [...prev, { id, from, to }];
      }
      return prev;
    });
  }, []);

  const deleteConnection = useCallback((id: string) => {
    setConnections(prev => prev.filter(conn => conn.id !== id));
  }, []);

  const exportDiagram = useCallback(() => {
    const data = {
      activities,
      swimlanes,
      connections,
      exportDate: new Date().toISOString(),
    };
    return JSON.stringify(data, null, 2);
  }, [activities, swimlanes, connections]);

  const importDiagram = useCallback((data: string) => {
    try {
      const parsed = JSON.parse(data);
      if (parsed.activities) setActivities(parsed.activities);
      if (parsed.swimlanes) setSwimlanes(parsed.swimlanes);
      if (parsed.connections) setConnections(parsed.connections);
    } catch (error) {
      console.error('Error importing diagram:', error);
      throw new Error('Formato de archivo inválido');
    }
  }, []);

  const resetToDefault = useCallback(() => {
    setActivities((processDetails[processId] || processDetails['default']).activities);
    setSwimlanes((processDetails[processId] || processDetails['default']).swimlanes);
    setConnections((processDetails[processId] || processDetails['default']).connections);
    localStorage.removeItem(`${STORAGE_PREFIX}${processId}`);
  }, [processId]);

  return (
    <ProcessContext.Provider
      value={{
        processId,
        activities,
        swimlanes,
        connections,
        isEditMode,
        setIsEditMode,
        loadProcess,
        addActivity,
        updateActivity,
        deleteActivity,
        moveActivity,
        addSwimlane,
        deleteSwimlane,
        updateSwimlane,
        addConnection,
        deleteConnection,
        exportDiagram,
        importDiagram,
        resetToDefault,
      }}
    >
      {children}
    </ProcessContext.Provider>
  );
}

export function useProcess() {
  const context = useContext(ProcessContext);
  if (!context) {
    throw new Error('useProcess must be used within ProcessProvider');
  }
  return context;
}
