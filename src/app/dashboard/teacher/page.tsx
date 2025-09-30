
'use client'

import { Bell, BookOpen, FileDown, Users } from 'lucide-react';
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
import { getAverage, mockCourses, mockStudents, mockNotifications } from '@/lib/mock-data';
import Link from 'next/link';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { ChartContainer, ChartTooltipContent, ChartConfig, ChartTooltip } from '@/components/ui/chart';
import { useMemo, useContext } from 'react';
import { GradesContext } from '@/context/GradesContext';

const chartConfig = {
  average: {
    label: 'Promedio',
    color: 'hsl(var(--chart-2))',
  },
  studentCount: {
    label: 'Estudiantes',
    color: 'hsl(var(--chart-1))',
  },
} satisfies ChartConfig;


export default function TeacherDashboard() {
  const { grades } = useContext(GradesContext);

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

  const courseAverages = useMemo(() => mockCourses.map(course => {
    const gradesForCourse = grades.filter(g => g.courseId === course.id);
    const average = gradesForCourse.length > 0 
      ? Math.round(gradesForCourse.reduce((acc, g) => acc + getAverage(g), 0) / gradesForCourse.length)
      : 0;
    return { name: course.name, average };
  }), [grades]);

  return (
    <div className="grid gap-6">
       <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de estudiantes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStudents.length}</div>
            <p className="text-xs text-muted-foreground mb-2">Estudiantes por curso</p>
             <ChartContainer config={chartConfig} className="h-[120px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={studentsPerCourse} margin={{ top: 20, right: 0, left: 0, bottom: 0 }}>
                        <XAxis dataKey="name" tickLine={false} tickMargin={10} axisLine={false} tickFormatter={(value) => value.slice(0, 3)} />
                        <YAxis hide domain={[0, 'dataMax + 2']}/>
                        <ChartTooltip cursor={{ fill: 'hsl(var(--muted))' }} content={<ChartTooltipContent indicator="dot" />} />
                        <Bar dataKey="studentCount" fill="var(--color-studentCount)" radius={2} />
                    </BarChart>
                </ResponsiveContainer>
             </ChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cursos asignados</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockCourses.length}</div>
            <p className="text-xs text-muted-foreground mb-2">Promedio de rendimiento</p>
             <ChartContainer config={chartConfig} className="h-[120px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={courseAverages} margin={{ top: 20, right: 0, left: 0, bottom: 0 }}>
                        <XAxis dataKey="name" tickLine={false} tickMargin={10} axisLine={false} tickFormatter={(value) => value.slice(0, 3)} />
                        <YAxis hide domain={[50, 100]} />
                        <ChartTooltip cursor={{ fill: 'hsl(var(--muted))' }} content={<ChartTooltipContent indicator="dot" />} />
                        <Bar dataKey="average" fill="var(--color-average)" radius={2} />
                    </BarChart>
                </ResponsiveContainer>
             </ChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Notificaciones enviadas</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockNotifications.length}</div>
            <p className="text-xs text-muted-foreground mb-2">Este año académico</p>
             <Table>
                <TableBody>
                    {mockNotifications.slice(0,3).map(notification => (
                        <TableRow key={notification.id}>
                            <TableCell className="py-1 truncate">{notification.title}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6">
        <Card>
           <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Rendimiento Reciente de Estudiantes</CardTitle>
                <CardDescription>Un vistazo al rendimiento de los estudiantes.</CardDescription>
              </div>
              <Button asChild>
                <Link href="/dashboard/teacher/students">Ver todos</Link>
              </Button>
            </div>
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
                <Select>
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
                      <Button variant="outline" size="sm" onClick={() => alert('Generando PDF (simulación)...')}>
                        PDF
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => alert('Generando Excel (simulación)...')}>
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
                      <Button variant="outline" size="sm" onClick={() => alert('Generando PDF (simulación)...')}>
                        PDF
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => alert('Generando Excel (simulación)...')}>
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
