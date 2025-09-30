'use client'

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
import { Badge } from '@/components/ui/badge';
import { mockCourses, mockGrades, mockStudents, getAverage } from '@/lib/mock-data';
import { ArrowLeft, ClipboardCheck, PenSquare } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export default function CourseDetailPage({ params }: { params: { courseId: string } }) {
  const course = mockCourses.find(c => c.id.toLowerCase() === params.courseId.toLowerCase());

  if (!course) {
    notFound();
  }

  const courseGrades = mockGrades.filter(g => g.courseId === course.id);
  const combinedData = courseGrades.map((grade) => {
    const student = mockStudents.find((s) => s.id === grade.studentId);
    const average = getAverage(grade);
    return { ...grade, studentName: student?.name, average };
  });

  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" asChild>
                <Link href="/dashboard/teacher/courses">
                    <ArrowLeft className="h-4 w-4" />
                    <span className="sr-only">Atrás</span>
                </Link>
            </Button>
            <div>
                <h1 className="text-2xl font-bold">{course.name}</h1>
                <p className="text-muted-foreground">Impartido por {course.teacher}</p>
            </div>
        </div>
        <Button asChild>
            <Link href={`/dashboard/teacher/attendance?courseId=${course.id}`}>
                <ClipboardCheck className="mr-2 h-4 w-4" />
                Tomar Asistencia
            </Link>
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Estudiantes Matriculados</CardTitle>
          <CardDescription>Ver el rendimiento de los estudiantes en este curso.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Estudiante</TableHead>
                <TableHead className="text-center">Prom.</TableHead>
                <TableHead className="text-center">Bim. 1</TableHead>
                <TableHead className="text-center">Bim. 2</TableHead>
                <TableHead className="text-center">Bim. 3</TableHead>
                <TableHead className="text-center">Bim. 4</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {combinedData.map((data) => (
                <TableRow key={data.studentId}>
                  <TableCell className="font-medium">{data.studentName}</TableCell>
                   <TableCell className="text-center">
                     <Badge variant={data.average >= 80 ? 'default' : data.average >= 60 ? 'secondary' : 'destructive'} 
                            className={data.average >= 80 ? 'bg-green-500 hover:bg-green-600' : data.average < 60 ? '' : 'bg-yellow-500 text-black hover:bg-yellow-600'}>
                      {data.average}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">{data.bimestre1}</TableCell>
                  <TableCell className="text-center">{data.bimestre2}</TableCell>
                  <TableCell className="text-center">{data.bimestre3}</TableCell>
                  <TableCell className="text-center">{data.bimestre4}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon">
                        <PenSquare className="h-4 w-4" />
                        <span className="sr-only">Editar calificación</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
