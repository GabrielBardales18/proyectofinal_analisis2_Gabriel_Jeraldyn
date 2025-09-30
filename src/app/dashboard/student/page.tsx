

'use client';

import { useState, useMemo } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { mockCourses, mockGrades, mockStudents, Grade, getAverage, calculateBimesterScore } from '@/lib/mock-data';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const studentId = '1'; // Mocking for Ana Martinez
const student = mockStudents.find(s => s.id === studentId);
const studentGrades = mockGrades.filter((g) => g.studentId === studentId);

type GradeWithCourseInfo = Grade & {
    courseName?: string;
    teacher?: string;
    average: number;
}

const combinedData: GradeWithCourseInfo[] = studentGrades.map(grade => {
    const course = mockCourses.find(c => c.id === grade.courseId);
    const average = getAverage(grade);
    return {
        ...grade,
        courseName: course?.name,
        teacher: course?.teacher,
        average,
    }
})


export default function StudentDashboard() {
  const [selectedCourse, setSelectedCourse] = useState('all');

  const studentCourses = useMemo(() => {
    const courseIds = new Set(studentGrades.map(g => g.courseId));
    return mockCourses.filter(c => courseIds.has(c.id));
  }, []);

  const filteredData = useMemo(() => {
    if (selectedCourse === 'all') {
      return combinedData;
    }
    return combinedData.filter(data => data.courseId === selectedCourse);
  }, [selectedCourse]);

  return (
    <div className="grid gap-6">
       <div className='mb-2 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4'>
        <div>
          <h2 className='text-2xl font-bold'>Mis Calificaciones</h2>
          <p className='text-muted-foreground'>Viendo calificaciones para {student?.name}</p>
        </div>
        <div className='flex gap-2'>
           <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                <SelectTrigger className="w-full sm:w-[180px]">
                    <SelectValue placeholder="Filtrar por curso" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">Todos los cursos</SelectItem>
                    {studentCourses.map(course => (
                        <SelectItem key={course.id} value={course.id}>{course.name}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <Select defaultValue='2024'>
                <SelectTrigger className="w-full sm:w-[180px]">
                    <SelectValue placeholder="Filtrar por año" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="2024">2024</SelectItem>
                    <SelectItem value="2023">2023</SelectItem>
                    <SelectItem value="2022">2022</SelectItem>
                </SelectContent>
            </Select>
        </div>
      </div>
      <Card>
        <CardHeader>
            <CardTitle>Resumen de Calificaciones</CardTitle>
            <CardDescription>Calificaciones detalladas por curso y bimestre.</CardDescription>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Curso</TableHead>
                        <TableHead className="text-center">Bim. 1</TableHead>
                        <TableHead className="text-center">Bim. 2</TableHead>
                        <TableHead className="text-center">Bim. 3</TableHead>
                        <TableHead className="text-center">Bim. 4</TableHead>
                        <TableHead className="text-center">Prom. Final</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredData.map(data => (
                        <TableRow key={data.courseId}>
                            <TableCell className="font-medium">
                                <div>{data.courseName}</div>
                                <div className='text-xs text-muted-foreground'>{data.teacher}</div>
                            </TableCell>
                            <TableCell className="text-center">{calculateBimesterScore(data.bimestre1)}</TableCell>
                            <TableCell className="text-center">{calculateBimesterScore(data.bimestre2)}</TableCell>
                            <TableCell className="text-center">{calculateBimesterScore(data.bimestre3)}</TableCell>
                            <TableCell className="text-center">{calculateBimesterScore(data.bimestre4)}</TableCell>
                            <TableCell className="text-center">
                                <Badge variant={data.average >= 80 ? 'default' : data.average >= 60 ? 'secondary' : 'destructive'} 
                                    className={`text-base ${data.average >= 80 ? 'bg-green-500 hover:bg-green-600' : data.average < 60 ? '' : 'bg-yellow-500 text-black hover:bg-yellow-600'}`}>
                                    {data.average}
                                </Badge>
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
