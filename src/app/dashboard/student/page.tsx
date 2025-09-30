'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
} from '@/components/ui/chart';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { mockCourses, mockGrades, mockNotifications, getAverage, mockStudents } from '@/lib/mock-data';
import { Bell, CheckCircle, TrendingDown, TrendingUp } from 'lucide-react';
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

const chartConfig = {
  grade: {
    label: 'Calificación',
    color: 'hsl(var(--primary))',
  },
} satisfies ChartConfig;

const overallAverage = Math.round(studentGrades.reduce((acc, grade) => acc + getAverage(grade), 0) / studentGrades.length);

export default function StudentDashboard() {
  return (
    <div className="grid gap-6">
       <div className='mb-2 flex justify-between items-center'>
        <div>
          <h2 className='text-2xl font-bold'>Mis Calificaciones</h2>
          <p className='text-muted-foreground'>Viendo calificaciones para {student?.name}</p>
        </div>
        <Select defaultValue='2024'>
            <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filtrar por año" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="2024">2024</SelectItem>
                <SelectItem value="2023">2023</SelectItem>
                <SelectItem value="2022">2022</SelectItem>
            </SelectContent>
        </Select>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Resumen de Rendimiento</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
                <div className="flex items-center gap-4 rounded-lg border p-4">
                  <div className='flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground'>
                      <span className='text-xl font-bold'>{overallAverage}</span>
                  </div>
                  <div>
                      <p className='font-bold'>Promedio General</p>
                      <p className='text-sm text-muted-foreground'>Todas las materias</p>
                  </div>
                </div>
                 <div className="flex items-center gap-4 rounded-lg border p-4">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-full ${overallAverage >= 80 ? 'bg-green-500' : 'bg-yellow-500'} text-white`}>
                      <CheckCircle className='h-6 w-6' />
                  </div>
                  <div>
                      <p className='font-bold'>{overallAverage >= 60 ? 'Aprobado' : 'Reprobado'}</p>
                      <p className='text-sm text-muted-foreground'>Estado del año escolar</p>
                  </div>
                </div>
            </CardContent>
          </Card>
        {studentGrades.map((grade) => {
            const course = mockCourses.find(c => c.id === grade.courseId);
            const average = getAverage(grade);
            const chartData = [
                { bimestre: 'Bim 1', grade: grade.bimestre1 },
                { bimestre: 'Bim 2', grade: grade.bimestre2 },
                { bimestre: 'Bim 3', grade: grade.bimestre3 },
                { bimestre: 'Bim 4', grade: grade.bimestre4 },
            ];
            const firstHalfAvg = (grade.bimestre1 + grade.bimestre2) / 2;
            const secondHalfAvg = (grade.bimestre3 + grade.bimestre4) / 2;
            const trend = secondHalfAvg >= firstHalfAvg ? 'up' : 'down';

            return (
                <Card key={grade.courseId}>
                    <CardHeader>
                        <div className='flex justify-between items-start'>
                            <div>
                                <CardTitle>{course?.name}</CardTitle>
                                <CardDescription>{course?.teacher}</CardDescription>
                            </div>
                            <div className='flex items-center gap-2'>
                                <div className={`flex items-center ${trend === 'up' ? 'text-green-500' : 'text-red-500'}`}>
                                    {trend === 'up' ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
                                </div>
                                <Badge variant={average >= 80 ? 'default' : average >= 60 ? 'secondary' : 'destructive'} 
                                    className={`text-lg ${average >= 80 ? 'bg-green-500 hover:bg-green-600' : average < 60 ? '' : 'bg-yellow-500 text-black hover:bg-yellow-600'}`}>
                                    {average}
                                </Badge>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                         <div className="h-[150px]">
                            <ChartContainer config={chartConfig}>
                                <BarChart accessibilityLayer data={chartData}>
                                    <CartesianGrid vertical={false} />
                                    <XAxis
                                        dataKey="bimestre"
                                        tickLine={false}
                                        tickMargin={10}
                                        axisLine={false}
                                        tickFormatter={(value) => value.slice(0, 5)}
                                    />
                                     <YAxis domain={[0, 100]} hide />
                                    <ChartTooltip
                                        cursor={false}
                                        content={<ChartTooltipContent indicator="dot" />}
                                    />
                                    <Bar dataKey="grade" fill="var(--color-grade)" radius={4} />
                                </BarChart>
                            </ChartContainer>
                         </div>
                    </CardContent>
                    <CardFooter className="flex justify-around text-center text-sm">
                        <div>
                            <p className="font-semibold">{grade.bimestre1}</p>
                            <p className="text-muted-foreground">Bim. 1</p>
                        </div>
                        <Separator orientation="vertical" className="h-8" />
                         <div>
                            <p className="font-semibold">{grade.bimestre2}</p>
                            <p className="text-muted-foreground">Bim. 2</p>
                        </div>
                        <Separator orientation="vertical" className="h-8" />
                         <div>
                            <p className="font-semibold">{grade.bimestre3}</p>
                            <p className="text-muted-foreground">Bim. 3</p>
                        </div>
                        <Separator orientation="vertical" className="h-8" />
                         <div>
                            <p className="font-semibold">{grade.bimestre4}</p>
                            <p className="text-muted-foreground">Bim. 4</p>
                        </div>
                    </CardFooter>
                </Card>
            )
        })}
        </div>
        
        <Card className="lg:col-span-1">
            <CardHeader>
                <CardTitle>Notificaciones</CardTitle>
                <CardDescription>Actualizaciones recientes de la escuela.</CardDescription>
            </CardHeader>
            <CardContent>
                <ul className="space-y-4">
                    {mockNotifications.map(notification => (
                        <li key={notification.id} className="flex items-start gap-4">
                            <div className="mt-1 rounded-full bg-accent p-2 text-accent-foreground">
                                <Bell className="h-4 w-4"/>
                            </div>
                            <div>
                                <p className="font-semibold">{notification.title}</p>
                                <p className="text-sm text-muted-foreground">{notification.description}</p>
                                <p className="text-xs text-muted-foreground mt-1">{notification.date}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
