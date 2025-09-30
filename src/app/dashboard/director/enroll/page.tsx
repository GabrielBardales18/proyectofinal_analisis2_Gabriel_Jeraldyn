
'use client'

import { useContext, useMemo } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UserPlus, User, FileText, GraduationCap, File, Sheet } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { StudentsContext } from '@/context/StudentsContext';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { allGrades, Student } from '@/lib/mock-data';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { useToast } from '@/hooks/use-toast';

declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}


export default function EnrollPage() {
  const { students, addStudent } = useContext(StudentsContext);
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('studentName') as string;
    const grade = formData.get('grade') as string;
    const parentName = formData.get('parentName') as string;
    const birthCertificate = formData.get('birthCertificate') as string;

    if (name && grade && parentName && birthCertificate) {
      try {
        addStudent({ name, grade, parentName, birthCertificate });
        toast({
          title: 'Éxito',
          description: 'Alumno inscrito exitosamente! Ahora puede ser activado en el portal de Administrador.',
        });
        (e.target as HTMLFormElement).reset();
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'No se pudo inscribir al alumno.',
        });
      }
    }
  };
  
  const studentsByGrade = useMemo(() => {
    return allGrades.reduce((acc, grade) => {
      acc[grade] = students.filter(s => s.grade === grade);
      return acc;
    }, {} as Record<string, typeof students>);
  }, [students]);

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.text("Reporte de Estudiantes Inscritos", 14, 16);
    doc.autoTable({
      startY: 20,
      head: [['Nombre del Alumno', 'Grado', 'Nombre del Padre/Encargado', 'CUI']],
      body: students.map(student => [student.name, student.grade, student.parentName || '', student.birthCertificate || '']),
    });
    doc.save('reporte_estudiantes_inscritos.pdf');
  };

  const handleExportExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(students.map(student => ({
      'Nombre del Alumno': student.name,
      'Grado': student.grade,
      'Nombre del Padre/Encargado': student.parentName || '',
      'CUI': student.birthCertificate || '',
    })));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Estudiantes');
    XLSX.writeFile(workbook, 'reporte_estudiantes_inscritos.xlsx');
  };

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div>
                  <CardTitle>Inscribir Nuevo Alumno</CardTitle>
                  <CardDescription>
                    Complete el formulario para registrar a un nuevo alumno en la escuela.
                  </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleExportPDF}>
                  <File className="mr-2 h-4 w-4" />
                  Exportar a PDF
                </Button>
                <Button variant="outline" onClick={handleExportExcel}>
                  <Sheet className="mr-2 h-4 w-4" />
                  Exportar a Excel
                </Button>
              </div>
          </div>
        </CardHeader>
        <CardContent>
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-2">
                <Label htmlFor="studentName">Nombre completo del alumno</Label>
                <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input id="studentName" name="studentName" placeholder="Ej: Juan José Pérez García" required className="pl-10" />
                </div>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="grade">Grado</Label>
                     <div className="relative">
                         <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Select name="grade" required>
                            <SelectTrigger id="grade" className="pl-10">
                                <SelectValue placeholder="Seleccione un grado" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Primer Grado">Primer Grado</SelectItem>
                                <SelectItem value="Segundo Grado">Segundo Grado</SelectItem>
                                <SelectItem value="Tercer Grado">Tercer Grado</SelectItem>
                                <SelectItem value="Cuarto Grado">Cuarto Grado</SelectItem>
                                <SelectItem value="Quinto Grado">Quinto Grado</SelectItem>
                                <SelectItem value="Sexto Grado">Sexto Grado</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="parentName">Nombre completo del padre o encargado</Label>
               <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input id="parentName" name="parentName" placeholder="Ej: María López" required className="pl-10" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="birthCertificate">Código Único de Identificación (CUI)</Label>
               <div className="relative">
                <FileText className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input id="birthCertificate" name="birthCertificate" placeholder="Ej: 1234 56789 0101" required className="pl-10" />
              </div>
            </div>
            <Button type="submit" className="w-full">
              <UserPlus className="mr-2 h-4 w-4" />
              Inscribir Alumno
            </Button>
          </form>
        </CardContent>
      </Card>
      
      <div className="grid gap-6">
        {allGrades.map(grade => (
            <Card key={grade}>
                <CardHeader>
                    <CardTitle>{grade}</CardTitle>
                </CardHeader>
                <CardContent>
                  {studentsByGrade[grade] && studentsByGrade[grade].length > 0 ? (
                      <Table>
                          <TableHeader>
                              <TableRow>
                                  <TableHead>Nombre del Estudiante</TableHead>
                                  <TableHead>Correo Generado</TableHead>
                              </TableRow>
                          </TableHeader>
                          <TableBody>
                              {studentsByGrade[grade].map(student => (
                                  <TableRow key={student.id}>
                                      <TableCell className="font-medium">{student.name}</TableCell>
                                      <TableCell>{student.email}</TableCell>
                                  </TableRow>
                              ))}
                          </TableBody>
                      </Table>
                  ) : (
                      <p className="text-muted-foreground text-sm">No hay estudiantes inscritos en este grado.</p>
                  )}
                </CardContent>
            </Card>
        ))}
      </div>
    </div>
  );
}
