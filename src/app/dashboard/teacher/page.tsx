
'use client'

import { Bell, BookOpen, UserCheck, Users, CheckCircle, XCircle, FileDown, Clock, AlertCircle } from 'lucide-react';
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
import { getAverage, mockCourses, mockStudents, mockNotifications, calculateBimesterScore } from '@/lib/mock-data';
import Link from 'next/link';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, PieChart, Pie, Cell, CartesianGrid } from 'recharts';
import { ChartContainer, ChartTooltipContent, ChartConfig, ChartTooltip, ChartLegend, ChartLegendContent } from '@/components/ui/chart';
import { useMemo, useContext, useState } from 'react';
import { GradesContext } from '@/context/GradesContext';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';


const chartConfig = {
  average: {
    label: 'Promedio',
    color: 'hsl(var(--chart-2))',
  },
  studentCount: {
    label: 'Estudiantes',
    color: 'hsl(var(--chart-1))',
  },
   presentes: {
    label: 'Presentes',
    color: 'hsl(var(--chart-1))',
    icon: CheckCircle,
  },
  ausentes: {
    label: 'Ausentes',
    color: 'hsl(var(--destructive))',
    icon: XCircle,
  },
} satisfies ChartConfig;


export default function TeacherDashboard() {
  const { grades } = useContext(GradesContext);
  const [selectedCourseForReport, setSelectedCourseForReport] = useState<string>('');

  const combinedData = useMemo(() => grades.map((grade) => {
    const student = mockStudents.find((s) => s.id === grade.studentId);
    const course = mockCourses.find((c) => c.id === grade.courseId);
    const average = getAverage(grade);
    
    return { ...grade, studentName: student?.name, courseName: course?.name, average };
  }), [grades]);

  const studentsPerCourse = useMemo(() => mockCourses.map(course => {
    const studentCount = new Set(grades.filter(g => g.courseId === course.id).map(g => g.studentId)).size;
    return { id: course.id, name: course.name, studentCount };
  }), [grades]);

  const totalStudents = mockStudents.length;

  // Simulación de asistencia más detallada
  const studentsAbsent = 2;
  const studentsJustifiedLate = 1;
  const studentsUnjustifiedLate = 2;
  const studentsPresent = totalStudents - studentsAbsent - studentsJustifiedLate - studentsUnjustifiedLate;


  const courseAverages = useMemo(() => mockCourses.map(course => {
    const gradesForCourse = grades.filter(g => g.courseId === course.id);
    if (gradesForCourse.length === 0) return { name: course.name, average: 0 };
    
    const totalAverage = gradesForCourse.reduce((acc, grade) => acc + getAverage(grade), 0);
    return {
        name: course.name,
        average: Math.round(totalAverage / gradesForCourse.length),
    }
  }), [grades]);

  return (
    <div className="grid gap-6">
       <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Presentes</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{studentsPresent}</div>
            <p className="text-xs text-muted-foreground">de {totalStudents} estudiantes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ausentes</CardTitle>
            <XCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{studentsAbsent}</div>
             <p className="text-xs text-muted-foreground">de {totalStudents} estudiantes</p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tardanza Justificada</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{studentsJustifiedLate}</div>
             <p className="text-xs text-muted-foreground">de {totalStudents} estudiantes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tardanza No Justificada</CardTitle>
            <AlertCircle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{studentsUnjustifiedLate}</div>
             <p className="text-xs text-muted-foreground">de {totalStudents} estudiantes</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
           <CardHeader>
            <CardTitle>Rendimiento General por Curso</CardTitle>
            <CardDescription>Promedio de calificaciones en todos los cursos.</CardDescription>
           </CardHeader>
          <CardContent>
             <ChartContainer config={chartConfig} className="h-[250px] w-full">
              <BarChart accessibilityLayer data={courseAverages}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="name" tickLine={false} tickMargin={10} axisLine={false} />
                <YAxis domain={[50, 100]} />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="dot" />}
                />
                <Bar dataKey="average" fill="var(--color-average)" radius={4}>
                </Bar>
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
            <CardHeader>
                <CardTitle>Rendimiento Reciente de Estudiantes</CardTitle>
                <CardDescription>Un vistazo al rendimiento de los estudiantes.</CardDescription>
            </CardHeader>
            <CardContent>
                 <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Estudiante</TableHead>
                      <TableHead>Curso</TableHead>
                      <TableHead className="text-center">Prom.</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {combinedData.slice(0, 5).map((data) => (
                      <TableRow key={`${data.studentId}-${data.courseId}`}>
                        <TableCell className="font-medium">{data.studentName}</TableCell>
                        <TableCell>{data.courseName}</TableCell>
                        <TableCell className="text-center">
                           <Badge variant={data.average >= 80 ? 'default' : data.average >= 60 ? 'secondary' : 'destructive'} 
                                  className={data.average >= 80 ? 'bg-green-500 hover:bg-green-600' : data.average < 60 ? '' : 'bg-yellow-500 text-black hover:bg-yellow-600'}>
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

       <Card>
        <CardHeader>
          <CardTitle>Generación de Informes</CardTitle>
          <CardDescription>
            Selecciona un curso para generar informes de rendimiento y asistencia.
          </CardDescription>
        </CardHeader>
        <CardContent>
           <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
             <div className="lg:col-span-1">
                <p className="text-sm font-medium mb-2">Seleccionar Curso</p>
                <Select value={selectedCourseForReport} onValueChange={setSelectedCourseForReport}>
                    <SelectTrigger id="courseReport">
                        <SelectValue placeholder="Seleccione un curso" />
                    </SelectTrigger>
                    <SelectContent>
                        {mockCourses.map(course => (
                            <SelectItem key={course.id} value={course.id}>{course.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
             </div>
             <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Card className="flex flex-col justify-between">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Reporte de Calificaciones</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      Calificaciones detalladas de los estudiantes del curso.
                    </p>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => alert('Generando PDF (simulación)...')} disabled={!selectedCourseForReport}>
                        PDF
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => alert('Generando Excel (simulación)...')} disabled={!selectedCourseForReport}>
                        Excel
                      </Button>
                    </div>
                  </CardContent>
                </Card>
                <Card className="flex flex-col justify-between">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Reporte de Asistencia</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      Registro de asistencia mensual para el curso seleccionado.
                    </p>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => alert('Generando PDF (simulación)...')} disabled={!selectedCourseForReport}>
                        PDF
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => alert('Generando Excel (simulación)...')} disabled={!selectedCourseForReport}>
                        Excel
                      </Button>
                    </div>
                  </CardContent>
                </Card>
             </div>
           </div>
        </CardContent>
      </Card>
    </div>
  );
}


    

    