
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
import { mockTeachers, mockCourses, Teacher, teacherCourseAssignments as initialAssignments } from '@/lib/mock-data';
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

export default function DirectorTeachersPage() {
  const [assignments, setAssignments] = useState(initialAssignments);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);

  const openAssignmentForm = (teacher: Teacher) => {
    setSelectedTeacher(teacher);
    setIsFormOpen(true);
  };

  const closeAssignmentForm = () => {
    setSelectedTeacher(null);
    setIsFormOpen(false);
  };

  const handleUpdateAssignments = (teacherId: string, courseIds: string[]) => {
    setAssignments(prev => ({
      ...prev,
      [teacherId]: courseIds,
    }));
  };

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Gestionar Profesores</CardTitle>
          <CardDescription>Asigna cursos a los profesores y gestiona sus responsabilidades.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Profesor</TableHead>
                <TableHead>Cursos Asignados</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockTeachers.map(teacher => (
                <TableRow key={teacher.id}>
                  <TableCell className="font-medium">{teacher.name}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{(assignments[teacher.id] || []).length} cursos</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" onClick={() => openAssignmentForm(teacher)}>
                      <PenSquare className="mr-2 h-4 w-4" />
                      Gestionar Asignaciones
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {selectedTeacher && (
        <AssignmentForm
          isOpen={isFormOpen}
          onClose={closeAssignmentForm}
          teacher={selectedTeacher}
          assignments={assignments[selectedTeacher.id] || []}
          onSave={handleUpdateAssignments}
        />
      )}
    </div>
  );
}

function AssignmentForm({
  isOpen,
  onClose,
  teacher,
  assignments,
  onSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  teacher: Teacher;
  assignments: string[];
  onSave: (teacherId: string, courseIds: string[]) => void;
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
    onSave(teacher.id, currentAssignments);
    onClose();
  };
  
  const assignedCourses = mockCourses.filter(course => currentAssignments.includes(course.id));
  const availableCourses = mockCourses.filter(course => !currentAssignments.includes(course.id));


  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Asignar Cursos</DialogTitle>
          <DialogDescription>
            Gestionar los cursos para el profesor <span className="font-semibold">{teacher.name}</span>.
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
