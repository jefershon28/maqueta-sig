import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { Activity, processDetails, ProcessDetail } from '../data/mockData';

interface Connection {
  id: string;
  from: string;
  to: string;
}

interface ProcessEditorContextType {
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

const ProcessEditorContext = createContext<ProcessEditorContextType | undefined>(undefined);

const STORAGE_PREFIX = 'sig-process-editor-';

interface ProcessEditorProviderProps {
  children: ReactNode;
  initialProcessId?: string;
}

export function ProcessEditorProvider({ children, initialProcessId = 'default' }: ProcessEditorProviderProps) {
  const [processId, setProcessId] = useState(initialProcessId);
  
  const getProcessData = (id: string) => processDetails[id] || processDetails['default'];
  
  const [activities, setActivities] = useState<Activity[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_PREFIX}${initialProcessId}`);
    if (saved) {
      try {
        const data = JSON.parse(saved);
        return data.activities || getProcessData(initialProcessId).activities;
      } catch {
        return getProcessData(initialProcessId).activities;
      }
    }
    return getProcessData(initialProcessId).activities;
  });

  const [swimlanes, setSwimlanes] = useState<string[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_PREFIX}${initialProcessId}`);
    if (saved) {
      try {
        const data = JSON.parse(saved);
        return data.swimlanes || getProcessData(initialProcessId).swimlanes;
      } catch {
        return getProcessData(initialProcessId).swimlanes;
      }
    }
    return getProcessData(initialProcessId).swimlanes;
  });

  const [connections, setConnections] = useState<Connection[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_PREFIX}${initialProcessId}`);
    if (saved) {
      try {
        const data = JSON.parse(saved);
        return data.connections || getProcessData(initialProcessId).connections;
      } catch {
        return getProcessData(initialProcessId).connections;
      }
    }
    return getProcessData(initialProcessId).connections;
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

  const loadProcess = (newProcessId: string) => {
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
  };

  const addActivity = (activity: Activity) => {
    setActivities(prev => [...prev, activity]);
  };

  const updateActivity = (id: string, updates: Partial<Activity>) => {
    setActivities(prev =>
      prev.map(act => (act.id === id ? { ...act, ...updates } : act))
    );
  };

  const deleteActivity = (id: string) => {
    setActivities(prev => prev.filter(act => act.id !== id));
    setConnections(prev => prev.filter(conn => conn.from !== id && conn.to !== id));
  };

  const moveActivity = (id: string, position: { x: number; y: number }, swimlane: string) => {
    setActivities(prev =>
      prev.map(act =>
        act.id === id ? { ...act, position, swimlane } : act
      )
    );
  };

  const addSwimlane = (name: string) => {
    if (!swimlanes.includes(name)) {
      setSwimlanes(prev => [...prev, name]);
    }
  };

  const deleteSwimlane = (name: string) => {
    setSwimlanes(prev => prev.filter(lane => lane !== name));
    setActivities(prev => prev.filter(act => act.swimlane !== name));
  };

  const updateSwimlane = (oldName: string, newName: string) => {
    setSwimlanes(prev => prev.map(lane => (lane === oldName ? newName : lane)));
    setActivities(prev =>
      prev.map(act =>
        act.swimlane === oldName ? { ...act, swimlane: newName } : act
      )
    );
  };

  const addConnection = (from: string, to: string) => {
    const id = `${from}-${to}`;
    if (!connections.find(conn => conn.from === from && conn.to === to)) {
      setConnections(prev => [...prev, { id, from, to }]);
    }
  };

  const deleteConnection = (id: string) => {
    setConnections(prev => prev.filter(conn => conn.id !== id));
  };

  const exportDiagram = () => {
    const data = {
      activities,
      swimlanes,
      connections,
      exportDate: new Date().toISOString(),
    };
    return JSON.stringify(data, null, 2);
  };

  const importDiagram = (data: string) => {
    try {
      const parsed = JSON.parse(data);
      if (parsed.activities) setActivities(parsed.activities);
      if (parsed.swimlanes) setSwimlanes(parsed.swimlanes);
      if (parsed.connections) setConnections(parsed.connections);
    } catch (error) {
      console.error('Error importing diagram:', error);
      throw new Error('Formato de archivo inválido');
    }
  };

  const resetToDefault = () => {
    setActivities((processDetails[processId] || processDetails['default']).activities);
    setSwimlanes((processDetails[processId] || processDetails['default']).swimlanes);
    setConnections((processDetails[processId] || processDetails['default']).connections);
    localStorage.removeItem(`${STORAGE_PREFIX}${processId}`);
  };

  return (
    <ProcessEditorContext.Provider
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
    </ProcessEditorContext.Provider>
  );
}

export function useProcessEditor() {
  const context = useContext(ProcessEditorContext);
  if (!context) {
    throw new Error('useProcessEditor must be used within ProcessEditorProvider');
  }
  return context;
}
