'use client';

import { useState } from 'react';
import Link from 'next/link';
import { GraduationCap, Lock, Mail } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function LoginPage() {
  const [role, setRole] = useState('teacher');

  const dashboardUrl = `/dashboard/${role}`;

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 rounded-full bg-primary p-3 text-primary-foreground">
            <GraduationCap className="h-10 w-10" />
          </div>
          <CardTitle className="text-2xl font-bold">
            Escuela Oficial Rural Mixta Caserío Los Arrozales
          </CardTitle>
          <CardDescription>
            ¡Bienvenido de nuevo! Por favor, inicie sesión en su cuenta.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="teacher" className="w-full" onValueChange={setRole}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="director">Director</TabsTrigger>
              <TabsTrigger value="teacher">Profesor</TabsTrigger>
              <TabsTrigger value="student">Estudiante</TabsTrigger>
            </TabsList>
            <TabsContent value="director">
              <LoginForm url={dashboardUrl} />
            </TabsContent>
            <TabsContent value="teacher">
              <LoginForm url={dashboardUrl} />
            </TabsContent>
            <TabsContent value="student">
              <LoginForm url={dashboardUrl} />
            </TabsContent>
          </Tabs>
          <div className="mt-4 text-center text-sm">
            ¿No tienes una cuenta?{' '}
            <Link href="/register" className="font-medium text-primary underline hover:text-primary/80">
              Registrarse
            </Link>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}

function LoginForm({ url }: { url: string }) {
  return (
    <form className="space-y-4 pt-4">
      <div className="space-y-2">
        <Label htmlFor="email">Correo electrónico</Label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input id="email" type="email" placeholder="m@example.com" required className="pl-10" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Contraseña</Label>
          <Link href="#" className="text-sm text-primary underline-offset-4 hover:underline">
            ¿Olvidaste tu contraseña?
          </Link>
        </div>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input id="password" type="password" required className="pl-10" />
        </div>
      </div>
      <Button asChild className="w-full bg-primary hover:bg-primary/90">
        <Link href={url}>Iniciar sesión</Link>
      </Button>
    </form>
  );
}
