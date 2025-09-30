
'use client'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UserPlus, User, FileText } from 'lucide-react';

export default function EnrollPage() {

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Handle form submission logic
    alert('Alumno inscrito exitosamente!');
    (e.target as HTMLFormElement).reset();
  };

  return (
    <div className="grid place-items-center">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Inscribir Nuevo Alumno</CardTitle>
          <CardDescription>
            Complete el formulario para registrar a un nuevo alumno en la escuela.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="studentName">Nombre completo del alumno</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input id="studentName" name="studentName" placeholder="Ej: Juan José Pérez García" required className="pl-10" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="parentName">Nombre completo del padre o encargado</Label>
               <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input id="parentName" name="parentName" placeholder="Ej: María López" required className="pl-10" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="birthCertificate">Código Único de Identificación (CUI)</Label>
               <div className="relative">
                <FileText className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input id="birthCertificate" name="birthCertificate" placeholder="Ej: 1234 56789 0101" required className="pl-10" />
              </div>
            </div>
            <Button type="submit" className="w-full">
              <UserPlus className="mr-2 h-4 w-4" />
              Inscribir Alumno
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
