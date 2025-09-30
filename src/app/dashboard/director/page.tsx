
'use client'

import { Bell, BookOpen, Users, BarChart, TrendingUp, TrendingDown, UserCheck, FileDown } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { mockStudents, mockCourses, mockGrades, getAverage, mockNotifications } from '@/lib/mock-data';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
} from '@/components/ui/chart';
import { Bar, CartesianGrid, XAxis, YAxis } from 'recharts';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';

const chartConfig = {
  average: {
    label: 'Promedio',
    color: 'hsl(var(--primary))',
  },
} satisfies ChartConfig;

export default function DirectorPage() {

    const totalStudents = mockStudents.length;
    const totalCourses = mockCourses.length;

    const studentsByGrade: {[key: string]: number} = mockStudents.reduce((acc, student) => {
        acc[student.grade] = (acc[student.grade] || 0) + 1;
        return acc;
    }, {} as {[key: string]: number});

    const chartData = Object.keys(studentsByGrade).map(grade => ({
        grade,
        students: studentsByGrade[grade]
    }));
    
    const graduatingStudents = mockStudents.filter(s => s.grade === '6to Grado');

    const gradeAverages = mockCourses.map(course => {
        const gradesForCourse = mockGrades.filter(g => g.courseId === course.id);
        if (gradesForCourse.length === 0) return { name: course.name, average: 0 };
        
        const totalAverage = gradesForCourse.reduce((acc, grade) => acc + getAverage(grade), 0);
        return {
            name: course.name,
            average: Math.round(totalAverage / gradesForCourse.length),
        }
    });

    const studentsPerCourse = mockCourses.map(course => {
        const studentCount = new Set(mockGrades.filter(g => g.courseId === course.id).map(g => g.studentId)).size;
        return { name: course.name, studentCount };
    });

  return (
    <div className="grid gap-6">
       <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Estudiantes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStudents}</div>
            <p className="text-xs text-muted-foreground mb-2">Estudiantes inscritos en la escuela</p>
             <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead className="h-8">Grado</TableHead>
                    <TableHead className="h-8 text-right">#</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {chartData.map(data => (
                        <TableRow key={data.grade}>
                            <TableCell className="py-1">{data.grade}</TableCell>
                            <TableCell className="py-1 text-right font-bold">{data.students}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Cursos</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCourses}</div>
            <p className="text-xs text-muted-foreground mb-2">Cursos ofrecidos este año</p>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="h-8">Curso</TableHead>
                        <TableHead className="h-8 text-right">Estudiantes</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {studentsPerCourse.map(course => (
                        <TableRow key={course.name}>
                            <TableCell className="py-1">{course.name}</TableCell>
                            <TableCell className="py-1 text-right font-bold">{course.studentCount}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alumnos por Graduarse</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{graduatingStudents.length}</div>
            <p className="text-xs text-muted-foreground mb-2">Estudiantes en el último año (6to Grado)</p>
             <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="h-8">Estudiante</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {graduatingStudents.slice(0,3).map(student => (
                        <TableRow key={student.id}>
                            <TableCell className="py-1">{student.name}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Notificaciones</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockNotifications.length}</div>
            <p className="text-xs text-muted-foreground mb-2">Enviadas este año académico</p>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="h-8">Recientes</TableHead>
                    </TableRow>
                </TableHeader>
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

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
           <CardHeader>
            <CardTitle>Rendimiento General por Curso</CardTitle>
            <CardDescription>Promedio de calificaciones en todos los cursos.</CardDescription>
           </CardHeader>
          <CardContent>
             <ChartContainer config={chartConfig} className="h-[250px] w-full">
              <BarChart accessibilityLayer data={gradeAverages}>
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
                <CardTitle>Distribución de Estudiantes</CardTitle>
                <CardDescription>Cantidad de estudiantes por grado.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Grado</TableHead>
                            <TableHead className="text-right"># Estudiantes</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                       {chartData.map(data => (
                         <TableRow key={data.grade}>
                            <TableCell>{data.grade}</TableCell>
                            <TableCell className="text-right font-bold">{data.students}</TableCell>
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
            Selecciona y genera informes personalizados en formato PDF o Excel.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Rendimiento de Cursos</CardTitle>
              <FileDown className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Análisis comparativo del promedio de todos los cursos.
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
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Distribución por Grado</CardTitle>
               <FileDown className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
               <p className="text-sm text-muted-foreground mb-4">
                Informe sobre la cantidad de estudiantes en cada grado.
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
           <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Listado General de Alumnos</CardTitle>
               <FileDown className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
               <p className="text-sm text-muted-foreground mb-4">
                Exporta la lista completa de todos los alumnos inscritos.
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
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Historial de Calificaciones</CardTitle>
               <FileDown className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
               <p className="text-sm text-muted-foreground mb-4">
                Informe detallado de las calificaciones de todos los alumnos.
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
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Reporte de Asistencia General</CardTitle>
               <FileDown className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
               <p className="text-sm text-muted-foreground mb-4">
                Consolidado de asistencia de todos los cursos y estudiantes.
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
        </CardContent>
      </Card>
    </div>
  );
}

    