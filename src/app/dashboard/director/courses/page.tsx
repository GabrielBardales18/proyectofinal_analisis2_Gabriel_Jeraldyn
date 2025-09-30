
'use client'

import { BookOpen, FileDown } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { mockCourses, mockStudents, mockGrades } from '@/lib/mock-data';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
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

export default function DirectorCoursesPage() {

  const coursesWithStudentCount = mockCourses.map(course => {
    const studentIds = new Set(mockGrades.filter(g => g.courseId === course.id).map(g => g.studentId));
    return {
      ...course,
      studentCount: studentIds.size,
    }
  });

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.text("Reporte de Cursos", 14, 16);
    doc.autoTable({
      startY: 20,
      head: [['ID', 'Nombre del Curso', 'Profesor', 'Estudiantes Matriculados']],
      body: coursesWithStudentCount.map(course => [
        course.id,
        course.name,
        course.teacher,
        course.studentCount,
      ]),
    });
    doc.save('reporte_cursos.pdf');
  };

  const handleExportExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(coursesWithStudentCount.map(course => ({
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
        <CardHeader className="flex flex-row justify-between items-center">
            <div>
                <CardTitle>Cursos</CardTitle>
                <CardDescription>Explore los cursos y los estudiantes matriculados en cada uno.</CardDescription>
            </div>
             <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  <FileDown className="mr-2 h-4 w-4" />
                  Generar Reporte de Cursos
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={handleExportPDF}>Exportar a PDF</DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportExcel}>Exportar a Excel</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {coursesWithStudentCount.map(course => (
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
                       {mockStudents.slice(0, 3).map(student => (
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
    </div>
  );
}
