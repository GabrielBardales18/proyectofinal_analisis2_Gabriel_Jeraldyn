'use client'

import { useState } from 'react';
import { PenSquare, PlusCircle, Trash2 } from 'lucide-react';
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
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { mockStudents, Student } from '@/lib/mock-data';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function StudentsPage() {
    const [students, setStudents] = useState<Student[]>(mockStudents);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingStudent, setEditingStudent] = useState<Student | null>(null);

    const handleAddStudent = (student: Omit<Student, 'id'>) => {
        const newStudent = { ...student, id: (students.length + 1).toString() };
        setStudents([...students, newStudent]);
    };

    const handleUpdateStudent = (student: Student) => {
        setStudents(students.map(s => s.id === student.id ? student : s));
    };

    const handleDeleteStudent = (studentId: string) => {
        setStudents(students.filter(s => s.id !== studentId));
    };

    const openEditForm = (student: Student) => {
        setEditingStudent(student);
        setIsFormOpen(true);
    }

    const openCreateForm = () => {
        setEditingStudent(null);
        setIsFormOpen(true);
    }
    
    const closeForm = () => {
        setIsFormOpen(false);
        setEditingStudent(null);
    }

  return (
    <div className="grid gap-6">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
                <div>
                    <CardTitle>Gestionar Estudiantes</CardTitle>
                    <CardDescription>Añadir, editar o eliminar registros de estudiantes.</CardDescription>
                </div>
                <Button onClick={openCreateForm}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Añadir Estudiante
                </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Grado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell className="font-medium">{student.id}</TableCell>
                    <TableCell>{student.name}</TableCell>
                    <TableCell>{student.grade}</TableCell>
                    <TableCell className="text-right space-x-2">
                        <Button variant="ghost" size="icon" onClick={() => openEditForm(student)}>
                            <PenSquare className="h-4 w-4" />
                            <span className="sr-only">Editar</span>
                        </Button>
                         <Button variant="destructive" size="icon" onClick={() => handleDeleteStudent(student.id)}>
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Eliminar</span>
                        </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <StudentFormDialog 
            isOpen={isFormOpen} 
            onClose={closeForm}
            onSubmit={editingStudent ? handleUpdateStudent : handleAddStudent}
            student={editingStudent}
        />
    </div>
  );
}

function StudentFormDialog({ isOpen, onClose, onSubmit, student }: { isOpen: boolean, onClose: () => void, onSubmit: (student: any) => void, student: Student | null }) {
    
    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const name = formData.get('name') as string;
        const grade = formData.get('grade') as string;
        if(student) {
            onSubmit({ id: student.id, name, grade });
        } else {
            onSubmit({ name, grade });
        }
        onClose();
    }

    if(!isOpen) return null;

    return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{student ? 'Editar Estudiante' : 'Añadir Nuevo Estudiante'}</DialogTitle>
          <DialogDescription>
            {student ? 'Realice cambios en el perfil del estudiante aquí.' : 'Complete los detalles para agregar un nuevo estudiante.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">Nombre</Label>
                <Input id="name" name="name" defaultValue={student?.name} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="grade" className="text-right">Grado</Label>
                 <Select name="grade" defaultValue={student?.grade}>
                    <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Seleccione un grado" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="4to Grado">4to Grado</SelectItem>
                        <SelectItem value="5to Grado">5to Grado</SelectItem>
                        <SelectItem value="6to Grado">6to Grado</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            </div>
            <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit">Guardar cambios</Button>
            </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
