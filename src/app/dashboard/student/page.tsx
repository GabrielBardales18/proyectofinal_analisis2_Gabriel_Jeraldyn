

'use client';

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
import { mockCourses, mockGrades, mockNotifications, getAverage, mockStudents, Grade } from '@/lib/mock-data';
import { Bell } from 'lucide-react';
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
              <CardTitle>Resumen de Calificaciones</CardTitle>
              <CardDescription>Calificaciones detalladas por curso y zona de trabajo.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Curso</TableHead>
                            <TableHead className="text-center">Actividades</TableHead>
                            <TableHead className="text-center">Parcial</TableHead>
                            <TableHead className="text-center">Ex. Final</TableHead>
                            <TableHead className="text-center">Prom. Final</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {combinedData.map(data => (
                            <TableRow key={data.courseId}>
                                <TableCell className="font-medium">
                                    <div>{data.courseName}</div>
                                    <div className='text-xs text-muted-foreground'>{data.teacher}</div>
                                </TableCell>
                                <TableCell className="text-center">{data.actividades}</TableCell>
                                <TableCell className="text-center">{data.parcial}</TableCell>
                                <TableCell className="text-center">{data.examenFinal}</TableCell>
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
