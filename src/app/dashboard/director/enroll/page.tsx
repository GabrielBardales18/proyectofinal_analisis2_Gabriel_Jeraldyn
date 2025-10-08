

'use client'

import { useContext, useState, useMemo } from 'react';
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
import { UserPlus, User, FileText, GraduationCap, File, Sheet, Calendar } from 'lucide-react';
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
  const [yearFilter, setYearFilter] = useState(new Date().getFullYear().toString());

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('studentName') as string;
    const grade = formData.get('grade') as string;
    const parentName = formData.get('parentName') as string;
    const birthCertificate = formData.get('birthCertificate') as string;
    const enrollmentYear = parseInt(formData.get('enrollmentYear') as string, 10);

    if (name && grade && parentName && birthCertificate && enrollmentYear) {
      try {
        addStudent({ name, grade, parentName, birthCertificate, enrollmentYear });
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
  
  const filteredStudents = useMemo(() => {
    return students.filter(student => student.enrollmentYear?.toString() === yearFilter);
  }, [students, yearFilter]);

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.text(`Reporte de Estudiantes Inscritos - ${yearFilter}`, 14, 16);
    doc.autoTable({
      startY: 20,
      head: [['Nombre del Alumno', 'Grado', 'Nombre del Padre/Encargado', 'CUI']],
      body: filteredStudents.map(student => [student.name, student.grade, student.parentName || '', student.birthCertificate || '']),
    });
    doc.save(`reporte_inscritos_${yearFilter}.pdf`);
  };

  const handleExportExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredStudents.map(student => ({
      'Nombre del Alumno': student.name,
      'Grado': student.grade,
      'Nombre del Padre/Encargado': student.parentName || '',
      'CUI': student.birthCertificate || '',
    })));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, `Inscritos ${yearFilter}`);
    XLSX.writeFile(workbook, `reporte_inscritos_${yearFilter}.xlsx`);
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
                    <Label htmlFor="grade">Grado a inscribir</Label>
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
             <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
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
            </div>
            <div className="space-y-2">
              <Label htmlFor="enrollmentYear">Año de Inscripción</Label>
               <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Select name="enrollmentYear" defaultValue={new Date().getFullYear().toString()} required>
                    <SelectTrigger id="enrollmentYear" className="pl-10">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="2024">2024</SelectItem>
                        <SelectItem value="2023">2023</SelectItem>
                        <SelectItem value="2022">2022</SelectItem>
                    </SelectContent>
                </Select>
              </div>
            </div>
            <Button type="submit" className="w-full">
              <UserPlus className="mr-2 h-4 w-4" />
              Inscribir Alumno
            </Button>
          </form>
        </CardContent>
      </Card>
      
      <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                    <CardTitle>Vista Previa del Reporte de Inscritos</CardTitle>
                    <CardDescription>
                        Así se verán los datos al exportar el reporte para el año seleccionado.
                    </CardDescription>
                </div>
                <div className="flex gap-2 items-center flex-wrap">
                    <Select value={yearFilter} onValueChange={setYearFilter}>
                        <SelectTrigger className="w-full sm:w-[120px]">
                            <SelectValue placeholder="Año" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="2024">2024</SelectItem>
                            <SelectItem value="2023">2023</SelectItem>
                            <SelectItem value="2022">2022</SelectItem>
                        </SelectContent>
                    </Select>
                    <Button variant="outline" onClick={handleExportPDF}>
                    <File className="mr-2 h-4 w-4" />
                    PDF
                    </Button>
                    <Button variant="outline" onClick={handleExportExcel}>
                    <Sheet className="mr-2 h-4 w-4" />
                    Excel
                    </Button>
                </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              {filteredStudents.length > 0 ? (
                  <Table>
                      <TableHeader>
                          <TableRow>
                              <TableHead>Nombre del Alumno</TableHead>
                              <TableHead>Grado</TableHead>
                              <TableHead>Padre o Encargado</TableHead>
                              <TableHead>CUI</TableHead>
                          </TableRow>
                      </TableHeader>
                      <TableBody>
                          {filteredStudents.map(student => (
                              <TableRow key={student.id}>
                                  <TableCell className="font-medium">{student.name}</TableCell>
                                  <TableCell>{student.grade}</TableCell>
                                  <TableCell>{student.parentName || 'N/A'}</TableCell>
                                  <TableCell>{student.birthCertificate || 'N/A'}</TableCell>
                              </TableRow>
                          ))}
                      </TableBody>
                  </Table>
              ) : (
                  <p className="text-muted-foreground text-sm text-center py-4">No hay estudiantes inscritos para el año {yearFilter}.</p>
              )}
            </div>
          </CardContent>
      </Card>
    </div>
  );
}
