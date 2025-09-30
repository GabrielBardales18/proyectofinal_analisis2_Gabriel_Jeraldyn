
'use client'

import { useState, useMemo } from 'react';
import { FileDown, PenSquare, PlusCircle, Search, Trash2 } from 'lucide-react';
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
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { mockStudents, Student, mockCourses, mockGrades } from '@/lib/mock-data';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

export default function DirectorStudentsPage() {
    const [students, setStudents] = useState<Student[]>(mockStudents);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingStudent, setEditingStudent] = useState<Student | null>(null);
    const [nameFilter, setNameFilter] = useState('');
    const [courseFilter, setCourseFilter] = useState('all');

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

    const filteredStudents = useMemo(() => {
        let filtered = students;

        if (nameFilter) {
            filtered = filtered.filter(student =>
                student.name.toLowerCase().includes(nameFilter.toLowerCase())
            );
        }

        if (courseFilter !== 'all') {
            const studentIdsInCourse = mockGrades
                .filter(grade => grade.courseId === courseFilter)
                .map(grade => grade.studentId);
            filtered = filtered.filter(student => studentIdsInCourse.includes(student.id));
        }

        return filtered;
    }, [students, nameFilter, courseFilter]);

    const handleExportPDF = () => {
        const doc = new jsPDF();
        doc.text("Reporte de Estudiantes", 14, 16);
        doc.autoTable({
        startY: 20,
        head: [['ID', 'Nombre', 'Grado']],
        body: filteredStudents.map(student => [student.id, student.name, student.grade]),
        });
        doc.save('reporte_estudiantes.pdf');
    };

    const handleExportExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(filteredStudents);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Estudiantes');
        XLSX.writeFile(workbook, 'reporte_estudiantes.xlsx');
    };


  return (
    <div className="grid gap-6">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
                <div>
                    <CardTitle>Gestionar Estudiantes</CardTitle>
                    <CardDescription>Añadir, editar o eliminar registros de estudiantes.</CardDescription>
                </div>
                 <div className='flex gap-2'>
                    <Button onClick={openCreateForm}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Añadir Estudiante
                    </Button>
                     <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline">
                            <FileDown className="mr-2 h-4 w-4" />
                            Generar Reporte
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                            <DropdownMenuItem onClick={handleExportPDF}>Exportar a PDF</DropdownMenuItem>
                            <DropdownMenuItem onClick={handleExportExcel}>Exportar a Excel</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="mb-4 flex items-center gap-4">
                <div className="relative w-full max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                        placeholder="Filtrar por nombre..."
                        value={nameFilter}
                        onChange={(e) => setNameFilter(e.target.value)}
                        className="pl-10"
                    />
                </div>
                <Select value={courseFilter} onValueChange={setCourseFilter}>
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Filtrar por curso" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Todos los cursos</SelectItem>
                        {mockCourses.map(course => (
                            <SelectItem key={course.id} value={course.id}>{course.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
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
                {filteredStudents.map((student) => (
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
