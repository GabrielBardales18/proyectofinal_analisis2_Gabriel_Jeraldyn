

'use client';

import { useState, useMemo, useContext } from 'react';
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
import { mockStudents, Grade, getAverage, calculateBimesterScore, getTeacherForCourse } from '@/lib/mock-data';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { File, Sheet } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { GradesContext } from '@/context/GradesContext';
import { CoursesContext } from '@/context/CoursesContext';
import { useUser } from '@/firebase';

declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}


export default function StudentDashboard() {
  const { user } = useUser(); // Using Firebase user
  const { grades } = useContext(GradesContext);
  const { courses } = useContext(CoursesContext);
  
  // Find the student profile from mock data using a property from the auth user if available
  // In a real app, you might fetch a 'students' collection doc using user.uid
  const student = useMemo(() => mockStudents.find(s => s.email === user?.email), [user]);
  const studentGrades = useMemo(() => grades.filter((g) => g.studentId === student?.id), [grades, student]);

  const [selectedYear, setSelectedYear] = useState('2024');
  const [selectedCourse, setSelectedCourse] = useState('all');
  const [selectedBimester, setSelectedBimester] = useState('all');

  type GradeWithCourseInfo = Grade & {
    courseName?: string;
    teacher?: string;
    average: number;
  }
  
  const combinedData: GradeWithCourseInfo[] = useMemo(() => studentGrades.map(grade => {
      const course = courses.find(c => c.id === grade.courseId);
      const studentInfo = mockStudents.find(s => s.id === grade.studentId);
      const teacherName = getTeacherForCourse(grade.courseId, studentInfo!.grade);
      const average = getAverage(grade);
      return {
          ...grade,
          courseName: course?.name,
          teacher: teacherName,
          average,
      }
  }), [studentGrades, courses]);

  const studentCourses = useMemo(() => {
    const courseIds = new Set(studentGrades.map(g => g.courseId));
    return courses.filter(c => courseIds.has(c.id));
  }, [studentGrades, courses]);

  const filteredData = useMemo(() => {
    if (selectedCourse === 'all') {
      return combinedData;
    }
    return combinedData.filter(data => data.courseId === selectedCourse);
  }, [selectedCourse, selectedYear, combinedData]);

  const getCardDescription = () => {
    const courseName = selectedCourse === 'all' ? 'todos los cursos' : courses.find(c => c.id === selectedCourse)?.name;
    if (selectedBimester === 'all') {
      return `Viendo el resumen anual para ${courseName} del año ${selectedYear}.`
    }
    return `Desglose de notas para el ${selectedBimester.replace('bimestre', 'Bimestre ')} en ${courseName} del año ${selectedYear}.`
  }

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.text(`Reporte de Calificaciones - ${student?.name || ''}`, 14, 16);
    doc.autoTable({
      startY: 20,
      head: [['Curso', 'Profesor', 'Bim. 1', 'Bim. 2', 'Bim. 3', 'Bim. 4', 'Prom. Final']],
      body: filteredData.map(d => [
        d.courseName,
        d.teacher,
        calculateBimesterScore(d.bimestre1),
        calculateBimesterScore(d.bimestre2),
        calculateBimesterScore(d.bimestre3),
        calculateBimesterScore(d.bimestre4),
        d.average,
      ]),
    });
    doc.save(`calificaciones_${student?.name?.replace(' ', '_')}.pdf`);
  };

  const handleExportExcel = () => {
    const dataToExport = filteredData.map(d => ({
      'Curso': d.courseName,
      'Profesor': d.teacher,
      'Bimestre 1': calculateBimesterScore(d.bimestre1),
      'Bimestre 2': calculateBimesterScore(d.bimestre2),
      'Bimestre 3': calculateBimesterScore(d.bimestre3),
      'Bimestre 4': calculateBimesterScore(d.bimestre4),
      'Promedio Final': d.average,
    }));
    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Calificaciones');
    XLSX.writeFile(workbook, `calificaciones_${student?.name?.replace(' ', '_')}.xlsx`);
  };

  if (!student) {
      return <div>Cargando perfil del estudiante...</div>
  }

  return (
    <div className="grid gap-6">
       <div className='mb-2 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4'>
        <div>
          <h2 className='text-2xl font-bold'>Mis Calificaciones</h2>
          <p className='text-muted-foreground'>Viendo calificaciones para {student?.name}</p>
        </div>
        <div className='flex flex-col sm:flex-row gap-2'>
           <Select value={selectedYear} onValueChange={setSelectedYear}>
              <SelectTrigger className="w-full sm:w-[120px]">
                <SelectValue placeholder="Año" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2024">2024</SelectItem>
                <SelectItem value="2023">2023</SelectItem>
              </SelectContent>
            </Select>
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
            <Select value={selectedBimester} onValueChange={setSelectedBimester}>
                <SelectTrigger className="w-full sm:w-[180px]">
                    <SelectValue placeholder="Filtrar por bimestre" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">Todos los bimestres</SelectItem>
                    <SelectItem value="bimestre1">Bimestre 1</SelectItem>
                    <SelectItem value="bimestre2">Bimestre 2</SelectItem>
                    <SelectItem value="bimestre3">Bimestre 3</SelectItem>
                    <SelectItem value="bimestre4">Bimestre 4</SelectItem>
                </SelectContent>
            </Select>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">Descargar Reporte</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={handleExportPDF}>
                  <File className="mr-2 h-4 w-4" />
                  Exportar a PDF
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportExcel}>
                  <Sheet className="mr-2 h-4 w-4" />
                  Exportar a Excel
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
        </div>
      </div>
      <Card>
        <CardHeader>
            <CardTitle>Resumen de Calificaciones</CardTitle>
            <CardDescription>{getCardDescription()}</CardDescription>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                   {selectedBimester === 'all' ? (
                        <TableRow>
                            <TableHead>Curso</TableHead>
                            <TableHead className="text-center">Bim. 1</TableHead>
                            <TableHead className="text-center">Bim. 2</TableHead>
                            <TableHead className="text-center">Bim. 3</TableHead>
                            <TableHead className="text-center">Bim. 4</TableHead>
                            <TableHead className="text-center">Prom. Final</TableHead>
                        </TableRow>
                   ) : (
                        <TableRow>
                            <TableHead>Curso</TableHead>
                            <TableHead className="text-center">Actividades (70pts)</TableHead>
                            <TableHead className="text-center">Parcial (10pts)</TableHead>
                            <TableHead className="text-center">Examen (20pts)</TableHead>
                            <TableHead className="text-center">Nota Final Bimestre</TableHead>
                        </TableRow>
                   )}
                </TableHeader>
                <TableBody>
                    {filteredData.map(data => {
                        const bimesterKey = selectedBimester as keyof typeof data;
                        const bimesterGrade = selectedBimester !== 'all' && typeof data[bimesterKey] === 'object' ? data[bimesterKey] as any : null;
                        const bimesterScore = bimesterGrade ? calculateBimesterScore(bimesterGrade) : 0;
                        return(
                            <TableRow key={data.courseId}>
                                <TableCell className="font-medium">
                                    <div>{data.courseName}</div>
                                    <div className='text-xs text-muted-foreground'>{data.teacher}</div>
                                </TableCell>

                                {selectedBimester === 'all' ? (
                                    <>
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
                                    </>
                                ) : (
                                    <>
                                        <TableCell className="text-center">{bimesterGrade?.actividades || 0}</TableCell>
                                        <TableCell className="text-center">{bimesterGrade?.parcial || 0}</TableCell>
                                        <TableCell className="text-center">{bimesterGrade?.examen || 0}</TableCell>
                                        <TableCell className="text-center">
                                            <Badge variant={bimesterScore >= 80 ? 'default' : bimesterScore >= 60 ? 'secondary' : 'destructive'} 
                                                className={`text-base ${bimesterScore >= 80 ? 'bg-green-500 hover:bg-green-600' : bimesterScore < 60 ? '' : 'bg-yellow-500 text-black hover:bg-yellow-600'}`}>
                                                {bimesterScore}
                                            </Badge>
                                        </TableCell>
                                    </>
                                )}
                            </TableRow>
                        )
                    })}
                </TableBody>
            </Table>
        </CardContent>
        </Card>
    </div>
  );
}
