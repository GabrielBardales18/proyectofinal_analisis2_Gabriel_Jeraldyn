
'use client';

import { useState } from 'react';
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
import { mockCourses, allGrades, gradeCourseAssignments as initialAssignments } from '@/lib/mock-data';
import { PenSquare, PlusCircle, Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';

export default function DirectorGradesPage() {
  const [assignments, setAssignments] = useState(initialAssignments);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedGrade, setSelectedGrade] = useState<string | null>(null);

  const openAssignmentForm = (grade: string) => {
    setSelectedGrade(grade);
    setIsFormOpen(true);
  };

  const closeAssignmentForm = () => {
    setSelectedGrade(null);
    setIsFormOpen(false);
  };

  const handleUpdateAssignments = (gradeName: string, courseIds: string[]) => {
    setAssignments(prev => ({
      ...prev,
      [gradeName]: courseIds,
    }));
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
  const [currentAssignments, setCurrentAssignments] = useState(assignments);
  const [selectedCourse, setSelectedCourse] = useState('');

  const handleAddCourse = () => {
    if (selectedCourse && !currentAssignments.includes(selectedCourse)) {
      setCurrentAssignments(prev => [...prev, selectedCourse]);
      setSelectedCourse('');
    }
  };

  const handleRemoveCourse = (courseId: string) => {
    setCurrentAssignments(prev => prev.filter(id => id !== courseId));
  };

  const handleSaveChanges = () => {
    onSave(grade, currentAssignments);
    onClose();
  };
  
  const assignedCourses = mockCourses.filter(course => currentAssignments.includes(course.id));
  const availableCourses = mockCourses.filter(course => !currentAssignments.includes(course.id));

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Asignar Cursos al Grado</DialogTitle>
          <DialogDescription>
            Gestionar los cursos para <span className="font-semibold">{grade}</span>.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Añadir nuevo curso</Label>
            <div className="flex gap-2">
              <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar un curso" />
                </SelectTrigger>
                <SelectContent>
                  {availableCourses.map(course => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button onClick={handleAddCourse}>
                <PlusCircle className="h-4 w-4" />
                <span className="sr-only">Añadir</span>
              </Button>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Cursos asignados</Label>
            <div className="space-y-2 rounded-md border p-2">
                {assignedCourses.length > 0 ? (
                    assignedCourses.map(course => (
                        <div key={course.id} className="flex items-center justify-between">
                            <span>{course.name}</span>
                            <Button variant="ghost" size="icon" onClick={() => handleRemoveCourse(course.id)}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                                <span className="sr-only">Eliminar</span>
                            </Button>
                        </div>
                    ))
                ) : (
                    <p className="text-sm text-muted-foreground text-center py-2">No hay cursos asignados.</p>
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
