
'use client';

import { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { mockStudents, Student } from '@/lib/mock-data';
import { Label } from '@/components/ui/label';

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<Student[]>(mockStudents);

  const handleStatusChange = (studentId: string, newStatus: boolean) => {
    setStudents(prevStudents =>
      prevStudents.map(student =>
        student.id === studentId ? { ...student, status: newStatus ? 'active' : 'inactive' } : student
      )
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Activar Estudiantes</CardTitle>
        <CardDescription>
          Aquí puede ver los estudiantes inscritos y cambiar su estado de activo a inactivo.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre del Estudiante</TableHead>
              <TableHead>Grado</TableHead>
              <TableHead>Correo Generado</TableHead>
              <TableHead>Contraseña</TableHead>
              <TableHead className="text-center">Estado</TableHead>
              <TableHead className="text-right">Activar/Desactivar</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.map(student => (
              <TableRow key={student.id}>
                <TableCell className="font-medium">{student.name}</TableCell>
                <TableCell>{student.grade}</TableCell>
                <TableCell>{student.email}</TableCell>
                <TableCell>{student.password}</TableCell>
                <TableCell className="text-center">
                  <Badge variant={student.status === 'active' ? 'default' : 'secondary'}
                   className={student.status === 'active' ? 'bg-green-500' : ''}>
                    {student.status === 'active' ? 'Activo' : 'Inactivo'}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end space-x-2">
                    <Switch
                      id={`status-${student.id}`}
                      checked={student.status === 'active'}
                      onCheckedChange={(checked) => handleStatusChange(student.id, checked)}
                    />
                    <Label htmlFor={`status-${student.id}`} className="sr-only">
                      Toggle Status
                    </Label>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
