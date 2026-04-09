import { Link } from 'react-router';
import { Settings, Workflow, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';

const modules = [
  {
    id: 'procesos',
    title: 'Procesos',
    description:
      'Process Designer Service — modela flujos tipo Bizagi, simula ejecución y formularios por etapa (mock).',
    to: '/settings/procesos',
    icon: Workflow,
    highlight: true,
  },
];

export function SettingsHomePage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 p-4 py-8 sm:p-8">
      <div className="flex items-start gap-4">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10">
          <Settings className="size-6 text-primary" aria-hidden />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Configuración</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Preferencias del sistema y módulos administrativos del ERP.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Módulos disponibles
        </h2>
        {modules.map((m) => (
          <Card
            key={m.id}
            className={
              m.highlight
                ? 'border-primary/25 shadow-sm transition-shadow hover:shadow-md'
                : 'transition-shadow hover:shadow-sm'
            }
          >
            <CardHeader className="flex flex-row items-start gap-4 space-y-0 pb-2">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted">
                <m.icon className="size-5 text-foreground" aria-hidden />
              </div>
              <div className="min-w-0 flex-1">
                <CardTitle className="text-lg">{m.title}</CardTitle>
                <CardDescription className="mt-1 text-sm leading-relaxed">{m.description}</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <Button asChild variant={m.highlight ? 'default' : 'outline'} size="sm" className="gap-1.5">
                <Link to={m.to}>
                  Abrir módulo
                  <ChevronRight className="size-4 opacity-80" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <p className="text-center text-xs text-muted-foreground">
        Otros apartados de configuración se irán habilitando en versiones posteriores de la maqueta.
      </p>
    </div>
  );
}
