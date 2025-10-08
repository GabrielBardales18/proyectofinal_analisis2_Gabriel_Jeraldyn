
'use client'

import { useState, useContext, useMemo } from 'react';
import { BookOpen, File, Sheet, PlusCircle } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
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
import { useToast } from '@/hooks/use-toast';
import { CoursesContext } from '@/context/CoursesContext';
import { GradesContext } from '@/context/GradesContext';
import { StudentsContext } from '@/context/StudentsContext';
import { UsersContext } from '@/context/UsersContext';
import { Course } from '@/lib/mock-data';

declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

export default function DirectorCoursesPage() {
  const { courses, addCourse } = useContext(CoursesContext);
  const { grades } = useContext(GradesContext);
  const { students } = useContext(StudentsContext);
  const { users } = useContext(UsersContext);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const { toast } = useToast();

  const handleAddCourse = (courseName: string) => {
    if (courseName.trim() === '') return;
    try {
        addCourse({ name: courseName });
        setIsCreateDialogOpen(false);
        toast({
            title: 'Éxito',
            description: 'Curso creado exitosamente.',
        });
    } catch (error) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'No se pudo crear el curso.',
        });
    }
  };

  const coursesWithDetails = useMemo(() => courses.map(course => {
    const studentIds = new Set(grades.filter(g => g.courseId === course.id).map(g => g.studentId));
    // This logic is flawed. A real app would have explicit teacher assignments.
    // We'll just assign the first teacher for demonstration.
    const teacher = users.find(u => u.role === 'teacher');
    
    return {
      ...course,
      studentCount: studentIds.size,
      teacher: teacher ? teacher.name : 'No asignado',
    }
  }), [courses, grades, users]);

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.text("Reporte de Cursos", 14, 16);
    doc.autoTable({
      startY: 20,
      head: [['ID', 'Nombre del Curso', 'Profesor', 'Estudiantes Matriculados']],
      body: coursesWithDetails.map(course => [
        course.id,
        course.name,
        course.teacher,
        course.studentCount,
      ]),
    });
    doc.save('reporte_cursos.pdf');
  };

  const handleExportExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(coursesWithDetails.map(course => ({
      ID: course.id,
      'Nombre del Curso': course.name,
      Profesor: course.teacher,
      'Estudiantes Matriculados': course.studentCount,
    })));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Cursos');
    XLSX.writeFile(workbook, 'reporte_cursos.xlsx');
  };


  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div>
                <CardTitle>Cursos</CardTitle>
                <CardDescription>Explore los cursos y los estudiantes matriculados en cada uno.</CardDescription>
            </div>
             <div className="flex gap-2 flex-wrap">
                <Button onClick={() => setIsCreateDialogOpen(true)}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Crear Curso
                </Button>
                <Button variant="outline" onClick={handleExportPDF}>
                  <File className="mr-2 h-4 w-4" />
                  Exportar a PDF
                </Button>
                <Button variant="outline" onClick={handleExportExcel}>
                  <Sheet className="mr-2 h-4 w-4" />
                  Exportar a Excel
                </Button>
            </div>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {coursesWithDetails.map(course => (
              <Card key={course.id}>
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <div className="rounded-lg bg-primary p-3 text-primary-foreground">
                            <BookOpen className="h-6 w-6" />
                        </div>
                        <div>
                            <CardTitle>{course.name}</CardTitle>
                            <CardDescription>{course.teacher}</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center">
                    <div className="flex -space-x-2 overflow-hidden">
                       {students.slice(0, 3).map(student => (
                          <Avatar key={student.id} className="h-8 w-8 border-2 border-background">
                            <AvatarImage src={`https://placehold.co/100x100.png`} data-ai-hint="student avatar" />
                            <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                       ))}
                    </div>
                    <Badge variant="secondary">{course.studentCount} estudiantes</Badge>
                  </div>
                </CardContent>
                 <div className="p-6 pt-0">
                    <Link href={`/dashboard/director/courses/${course.id}`} className="w-full">
                        <Button variant="outline" className="w-full">Ver detalles del curso</Button>
                    </Link>
                </div>
              </Card>
          ))}
        </CardContent>
      </Card>
      <CourseFormDialog 
        isOpen={isCreateDialogOpen}
        onClose={() => setIsCreateDialogOpen(false)}
        onSubmit={handleAddCourse}
      />
    </div>
  );
}

function CourseFormDialog({ isOpen, onClose, onSubmit }: { isOpen: boolean, onClose: () => void, onSubmit: (name: string) => void }) {
    
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const formData = new FormData(e.currentTarget);
      const name = formData.get('name') as string;
      onSubmit(name);
  }

  if(!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Crear Nuevo Curso</DialogTitle>
          <DialogDescription>
            Complete los detalles para agregar un nuevo curso a la escuela.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">Nombre</Label>
                  <Input id="name" name="name" placeholder="Ej: Programación" className="col-span-3" required />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
              <Button type="submit">Crear Curso</Button>
            </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
    