import { ProcessDesignerProvider } from './ProcessDesignerContext';
import { ProcessDesignerPage } from './ProcessDesignerPage';

/** Punto de montaje del microservicio — provider acotado a esta ruta. */
export function ProcessDesignerRoute() {
  return (
    <ProcessDesignerProvider>
      <ProcessDesignerPage />
    </ProcessDesignerProvider>
  );
}
