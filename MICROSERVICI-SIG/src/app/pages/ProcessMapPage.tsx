import { ProcessMap } from '../components/ProcessMap';
import { ProcessMapToolbar } from '../components/ProcessMapToolbar';

export function ProcessMapPage() {
  return (
    <div className="flex flex-col h-full">
      <ProcessMapToolbar />
      <div className="flex-1 overflow-auto">
        <ProcessMap />
      </div>
    </div>
  );
}