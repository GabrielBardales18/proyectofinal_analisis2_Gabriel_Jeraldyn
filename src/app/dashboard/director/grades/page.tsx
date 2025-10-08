'use client';

import { useState, useContext } from 'react';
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
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { allGrades } from '@/lib/mock-data';
import { PenSquare } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { CoursesContext } from '@/context/CoursesContext';

// NOTE: This component is now partially hardcoded as grade-course assignments
// are not stored in Firestore in this version.
export default function DirectorGradesPage() {
  const [assignments, setAssignments] = useState<Record<string, string[]>>({
    'Primer Grado': ['C1', 'C4', 'C5', 'C6'],
    'Segundo Grado': ['C1', 'C4', 'C5', 'C6'],
    'Tercer Grado': ['C1', 'C2', 'C4', 'C5'],
    'Cuarto Grado': ['C1', 'C2', 'C3', 'C4'],
    'Quinto Grado': ['C1', 'C2', 'C3', 'C4'],
    'Sexto Grado': ['C1', 'C2', 'C3', 'C4'],
  });
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedGrade, setSelectedGrade] = useState<string | null>(null);
  const { toast } = useToast();

  const openAssignmentForm = (grade: string) => {
    setSelectedGrade(grade);
    setIsFormOpen(true);
  };

  const closeAssignmentForm = () => {
    setSelectedGrade(null);
    setIsFormOpen(false);
  };

  const handleUpdateAssignments = (gradeName: string, courseIds: string[]) => {
    // In a real app, this would update a 'grades' collection in Firestore
    try {
      setAssignments(prev => ({
        ...prev,
        [gradeName]: courseIds,
      }));
      toast({
        title: 'Éxito',
        description: `Cursos para ${gradeName} actualizados.`,
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'No se pudo actualizar la asignación de cursos.',
      });
    }
  };

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Gestionar Grados</CardTitle>
          <CardDescription>Asigna cursos a cada grado académico.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Grado</TableHead>
                <TableHead>Cursos Asignados</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allGrades.map(grade => (
                <TableRow key={grade}>
                  <TableCell className="font-medium">{grade}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{(assignments[grade] || []).length} cursos</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" onClick={() => openAssignmentForm(grade)}>
                      <PenSquare className="mr-2 h-4 w-4" />
                      Gestionar Cursos
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {selectedGrade && (
        <AssignmentForm
          isOpen={isFormOpen}
          onClose={closeAssignmentForm}
          grade={selectedGrade}
          assignments={assignments[selectedGrade] || []}
          onSave={handleUpdateAssignments}
        />
      )}
    </div>
  );
}

function AssignmentForm({
  isOpen,
  onClose,
  grade,
  assignments,
  onSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  grade: string;
  assignments: string[];
  onSave: (gradeName: string, courseIds: string[]) => void;
}) {
  const { courses: mockCourses } = useContext(CoursesContext);
  const [selectedCourses, setSelectedCourses] = useState(assignments);

  const handleCheckboxChange = (courseId: string) => {
    setSelectedCourses(prev => 
      prev.includes(courseId)
        ? prev.filter(id => id !== courseId)
        : [...prev, courseId]
    );
  };

  const handleSaveChanges = () => {
    onSave(grade, selectedCourses);
    onClose();
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Asignar Cursos a {grade}</DialogTitle>
          <DialogDescription>
            Seleccione los cursos que se impartirán en este grado.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-3">
            <Label>Cursos Disponibles</Label>
            <div className="space-y-2 rounded-md border p-4">
                {mockCourses.length > 0 ? (
                    mockCourses.map(course => (
                        <div key={course.id} className="flex items-center space-x-2">
                            <Checkbox
                                id={`course-${course.id}`}
                                checked={selectedCourses.includes(course.id)}
                                onCheckedChange={() => handleCheckboxChange(course.id)}
                            />
                            <Label htmlFor={`course-${course.id}`} className="font-normal">
                                {course.name}
                            </Label>
                        </div>
                    ))
                ) : (
                    <p className="text-sm text-muted-foreground text-center py-2">No hay cursos creados.</p>
                )}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="button" onClick={handleSaveChanges}>
            Guardar Cambios
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
    