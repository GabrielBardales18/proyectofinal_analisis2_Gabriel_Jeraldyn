
'use client'

import { useContext } from 'react';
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
import { mockStudents, getAverage, Grade, calculateBimesterScore, getTeacherForCourse } from '@/lib/mock-data';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { notFound, useParams } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { GradesContext } from '@/context/GradesContext';
import { CoursesContext } from '@/context/CoursesContext';


type GradeWithStudentInfo = Grade & {
    studentName?: string;
    studentGrade?: string;
    average: number;
}

export default function CourseDetailPage() {
  const params = useParams();
  const courseId = params.courseId as string;
  const { courses } = useContext(CoursesContext);
  const course = courses.find(c => c.id === courseId);
  const { grades } = useContext(GradesContext);

  if (!course) {
    // This can happen briefly on first load
    return <div>Cargando...</div>;
  }
  
  const courseGrades = grades.filter(g => g.courseId === course.id);
  const combinedData: GradeWithStudentInfo[] = courseGrades.map((grade) => {
    const student = mockStudents.find((s) => s.id === grade.studentId);
    const average = getAverage(grade);
    return { ...grade, studentName: student?.name, studentGrade: student?.grade, average };
  });

  const firstStudent = mockStudents.find(s => s.id === combinedData[0]?.studentId);
  const teacherName = firstStudent ? getTeacherForCourse(course.id, firstStudent.grade) : 'No asignado';

  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" asChild>
                <Link href="/dashboard/director/courses">
                    <ArrowLeft className="h-4 w-4" />
                    <span className="sr-only">Atrás</span>
                </Link>
            </Button>
            <div>
                <h1 className="text-2xl font-bold">{course.name}</h1>
                <p className="text-muted-foreground">Impartido por {teacherName}</p>
            </div>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Estudiantes Matriculados</CardTitle>
          <CardDescription>Rendimiento de los estudiantes en este curso.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Estudiante</TableHead>
                <TableHead>Grado</TableHead>
                <TableHead className="text-center">Prom.</TableHead>
                <TableHead className="text-center">Bim. 1</TableHead>
                <TableHead className="text-center">Bim. 2</TableHead>
                <TableHead className="text-center">Bim. 3</TableHead>
                <TableHead className="text-center">Bim. 4</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {combinedData.map((data) => (
                <TableRow key={data.studentId}>
                    <TableCell className="font-medium flex items-center gap-3">
                        <Avatar className="h-8 w-8 border-2 border-background">
                            <AvatarImage src={`https://placehold.co/100x100.png`} data-ai-hint="student avatar" />
                            <AvatarFallback>{data.studentName?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        {data.studentName}
                    </TableCell>
                  <TableCell>{data.studentGrade}</TableCell>
                   <TableCell className="text-center">
                     <Badge variant={data.average >= 80 ? 'default' : data.average >= 60 ? 'secondary' : 'destructive'} 
                            className={data.average >= 80 ? 'bg-green-500 hover:bg-green-600' : data.average < 60 ? '' : 'bg-yellow-500 text-black hover:bg-yellow-600'}>
                      {data.average}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">{calculateBimesterScore(data.bimestre1)}</TableCell>
                  <TableCell className="text-center">{calculateBimesterScore(data.bimestre2)}</TableCell>
                  <TableCell className="text-center">{calculateBimesterScore(data.bimestre3)}</TableCell>
                  <TableCell className="text-center">{calculateBimesterScore(data.bimestre4)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
