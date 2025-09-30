

'use client'

import { useContext, useState } from 'react';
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
import { mockCourses, mockStudents, getAverage, Grade } from '@/lib/mock-data';
import { ArrowLeft, ClipboardCheck, PenSquare } from 'lucide-react';
import Link from 'next/link';
import { notFound, useParams } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { GradesContext } from '@/context/GradesContext';

type GradeWithStudentInfo = Grade & {
    studentName?: string;
    average: number;
}

export default function CourseDetailPage() {
  const params = useParams();
  const courseId = params.courseId as string;
  const course = mockCourses.find(c => c.id === courseId);

  const { grades, updateGrade } = useContext(GradesContext);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingGrade, setEditingGrade] = useState<GradeWithStudentInfo | null>(null);

  if (!course) {
    notFound();
  }
  
  const courseGrades = grades.filter(g => g.courseId === course.id);
  const combinedData: GradeWithStudentInfo[] = courseGrades.map((grade) => {
    const student = mockStudents.find((s) => s.id === grade.studentId);
    const average = getAverage(grade);
    return { ...grade, studentName: student?.name, average };
  });

  const handleOpenForm = (grade: GradeWithStudentInfo) => {
    setEditingGrade(grade);
    setIsFormOpen(true);
  }

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingGrade(null);
  }

  const handleUpdateGrade = (updatedGrade: Grade) => {
    updateGrade(updatedGrade);
    handleCloseForm();
  }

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
            <Link href={`/dashboard/teacher/students?courseId=${course.id}`}>
                <ClipboardCheck className="mr-2 h-4 w-4" />
                Tomar Asistencia
            </Link>
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Estudiantes Matriculados</CardTitle>
          <CardDescription>Ver y editar el rendimiento de los estudiantes en este curso.</CardDescription>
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
                    <Button variant="ghost" size="icon" onClick={() => handleOpenForm(data)}>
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
      {editingGrade && (
        <GradeFormDialog
            isOpen={isFormOpen}
            onClose={handleCloseForm}
            onSubmit={handleUpdateGrade}
            grade={editingGrade}
        />
      )}
    </div>
  );
}


function GradeFormDialog({ isOpen, onClose, onSubmit, grade }: { isOpen: boolean, onClose: () => void, onSubmit: (grade: Grade) => void, grade: GradeWithStudentInfo | null }) {
    
    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!grade) return;
        const formData = new FormData(e.currentTarget);
        const updatedGrade: Grade = {
            studentId: grade.studentId,
            courseId: grade.courseId,
            bimestre1: Number(formData.get('bimestre1')),
            bimestre2: Number(formData.get('bimestre2')),
            bimestre3: Number(formData.get('bimestre3')),
            bimestre4: Number(formData.get('bimestre4')),
        };
        onSubmit(updatedGrade);
    }

    if(!isOpen || !grade) return null;

    return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Editar Calificaciones</DialogTitle>
          <DialogDescription>
            Modificar las notas para el estudiante <span className="font-semibold">{grade.studentName}</span>.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4 sm:grid-cols-2">
                <div className="grid grid-cols-4 sm:grid-cols-1 items-center sm:items-start gap-4 sm:gap-2">
                    <Label htmlFor="bimestre1" className="text-right sm:text-left">Bimestre 1</Label>
                    <Input id="bimestre1" name="bimestre1" type="number" defaultValue={grade.bimestre1} className="col-span-3 sm:col-span-1" />
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-1 items-center sm:items-start gap-4 sm:gap-2">
                    <Label htmlFor="bimestre2" className="text-right sm:text-left">Bimestre 2</Label>
                    <Input id="bimestre2" name="bimestre2" type="number" defaultValue={grade.bimestre2} className="col-span-3 sm:col-span-1" />
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-1 items-center sm:items-start gap-4 sm:gap-2">
                    <Label htmlFor="bimestre3" className="text-right sm:text-left">Bimestre 3</Label>
                    <Input id="bimestre3" name="bimestre3" type="number" defaultValue={grade.bimestre3} className="col-span-3 sm:col-span-1" />
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-1 items-center sm:items-start gap-4 sm:gap-2">
                    <Label htmlFor="bimestre4" className="text-right sm:text-left">Bimestre 4</Label>
                    <Input id="bimestre4" name="bimestre4" type="number" defaultValue={grade.bimestre4} className="col-span-3 sm:col-span-1" />
                </div>
            </div>
            <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit">Guardar Cambios</Button>
            </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
