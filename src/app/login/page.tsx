'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
import { useToast } from '@/hooks/use-toast';

// Hardcoded credentials
const MOCK_USERS = {
  'admin@escolares.com': { pass: 'Admin123!', role: 'admin' },
  'director@email.com': { pass: 'password123', role: 'director' },
  'juan.perez@email.com': { pass: 'password123', role: 'teacher' },
  'ana.martinez@email.com': { pass: 'password123', role: 'student' },
};

export default function LoginPage() {
  const [role, setRole] = useState('teacher');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();
  const { toast } = useToast();

  const handleLogin = () => {
    const userCredentials = MOCK_USERS[email as keyof typeof MOCK_USERS];
    
    // Check if user exists and password is correct
    if (userCredentials && userCredentials.pass === password) {
       // If user is admin, they can only log in as admin
       if (userCredentials.role === 'admin' && role !== 'admin' && email === 'admin@escolares.com') {
           toast({
              variant: 'destructive',
              title: 'Acceso Denegado',
              description: 'La cuenta de administrador solo puede iniciar sesión como administrador.',
           });
           // Simulate setting the admin tab for login
           setRole('director'); // A bit of a hack, assuming admin logs in via a non-student/teacher tab
           return;
       }

       // Map form role to system role for routing
       const routeRole = userCredentials.role === 'admin' ? 'admin/users' : userCredentials.role;

       toast({
         title: '¡Bienvenido de nuevo!',
         description: 'Inicio de sesión exitoso.',
       });
       router.push(`/dashboard/${routeRole}`);
    } else {
       toast({
         variant: 'destructive',
         title: 'Error de inicio de sesión',
         description: 'El correo electrónico o la contraseña son incorrectos. Por favor, inténtelo de nuevo.',
       });
    }
  };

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
          <Tabs defaultValue="teacher" value={role} className="w-full" onValueChange={setRole}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="director">Director</TabsTrigger>
              <TabsTrigger value="teacher">Profesor</TabsTrigger>
              <TabsTrigger value="student">Estudiante</TabsTrigger>
            </TabsList>
            <div className="pt-4">
               <form onSubmit={(e) => { e.preventDefault(); handleLogin(); }} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Correo electrónico</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input 
                      id="email" 
                      type="email" 
                      placeholder="m@example.com" 
                      required 
                      className="pl-10" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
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
                    <Input 
                      id="password" 
                      type="password" 
                      required 
                      className="pl-10" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full bg-primary hover:bg-primary/90">
                  Iniciar sesión
                </Button>
              </form>
            </div>
          </Tabs>
        </CardContent>
      </Card>
    </main>
  );
}
