import { Link, useMatches } from 'react-router';
import { Construction, Home } from 'lucide-react';
import type { RoutePageMeta } from '../config/routeMeta';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../components/ui/card';

export function PlaceholderPage() {
  const matches = useMatches();
  const leaf = matches[matches.length - 1];
  const handle = leaf?.handle as Partial<RoutePageMeta> | undefined;
  const title = handle?.pageTitle ?? 'Sección';
  const description =
    handle?.pageDescription ?? 'Esta área se habilitará en una próxima versión del SIG.';

  return (
    <div className="flex min-h-[min(70dvh,720px)] items-center justify-center p-4 sm:p-8">
      <Card className="w-full max-w-md border-border shadow-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex size-14 items-center justify-center rounded-2xl bg-muted">
            <Construction className="size-8 text-muted-foreground" aria-hidden />
          </div>
          <CardTitle className="text-xl">{title}</CardTitle>
          <CardDescription className="text-base">{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-center text-sm text-muted-foreground">
            Mientras tanto puedes continuar con el mapa de procesos o la biblioteca documental.
          </p>
        </CardContent>
        <CardFooter className="flex justify-center pb-6">
          <Button asChild variant="default">
            <Link to="/" className="gap-2">
              <Home className="size-4" />
              Volver al inicio
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
