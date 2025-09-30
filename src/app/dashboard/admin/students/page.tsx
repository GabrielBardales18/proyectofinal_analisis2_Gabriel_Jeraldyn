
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
import { mockStudents, Student } from '@/lib/mock-data';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<Student[]>(mockStudents);

  const handleStatusChange = (studentId: string, newStatus: 'active' | 'inactive') => {
    setStudents(prevStudents =>
      prevStudents.map(student =>
        student.id === studentId ? { ...student, status: newStatus } : student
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
              <TableHead className="text-right w-[180px]">Cambiar Estado</TableHead>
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
                  <Select
                    value={student.status}
                    onValueChange={(newStatus: 'active' | 'inactive') => handleStatusChange(student.id, newStatus)}
                  >
                    <SelectTrigger>
                        <SelectValue placeholder="Cambiar estado" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="active">Activo</SelectItem>
                        <SelectItem value="inactive">Inactivo</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
