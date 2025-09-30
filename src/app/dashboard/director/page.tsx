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
import { mockStudents, mockCourses, mockGrades, getAverage } from '@/lib/mock-data';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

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

    const gradeAverages = mockCourses.map(course => {
        const gradesForCourse = mockGrades.filter(g => g.courseId === course.id);
        if (gradesForCourse.length === 0) return { name: course.name, average: 0 };
        
        const totalAverage = gradesForCourse.reduce((acc, grade) => acc + getAverage(grade), 0);
        return {
            name: course.name,
            average: Math.round(totalAverage / gradesForCourse.length),
        }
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
            <p className="text-xs text-muted-foreground">Estudiantes inscritos en la escuela</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Cursos</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCourses}</div>
            <p className="text-xs text-muted-foreground">Cursos ofrecidos este año</p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alumnos por Graduarse</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{studentsByGrade['6to Grado'] || 0}</div>
            <p className="text-xs text-muted-foreground">Estudiantes en el último año</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Notificaciones</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5</div>
            <p className="text-xs text-muted-foreground">Enviadas este año académico</p>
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
        <CardContent className="grid gap-4 md:grid-cols-2">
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
        </CardContent>
      </Card>
    </div>
  );
}
