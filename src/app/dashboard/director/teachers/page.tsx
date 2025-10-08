'use client';

import { useState, useContext, useMemo } from 'react';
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
import { Teacher, allGrades } from '@/lib/mock-data';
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
import { UsersContext } from '@/context/UsersContext';
import { useToast } from '@/hooks/use-toast';
import { WithId } from '@/firebase';

// NOTE: This component is now partially hardcoded as teacher-grade assignments
// are not stored in Firestore in this version.
export default function DirectorTeachersPage() {
  const { users } = useContext(UsersContext);
  const { toast } = useToast();
  const mockTeachers = useMemo(() => users.filter(u => u.role === 'teacher') as WithId<Teacher>[], [users]);
  
  const [assignments, setAssignments] = useState({
    'T1': ['Cuarto Grado', 'Quinto Grado'],
    'T2': ['Sexto Grado'],
    'T3': ['Primer Grado', 'Segundo Grado', 'Tercer Grado'],
  });
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<WithId<Teacher> | null>(null);

  const openAssignmentForm = (teacher: WithId<Teacher>) => {
    setSelectedTeacher(teacher);
    setIsFormOpen(true);
  };

  const closeAssignmentForm = () => {
    setSelectedTeacher(null);
    setIsFormOpen(false);
  };

  const handleUpdateAssignments = (teacherId: string, gradeNames: string[]) => {
    // In a real app, this would update a 'teachers' or 'assignments' collection in Firestore
    try {
      setAssignments(prev => ({
        ...prev,
        [teacherId]: gradeNames,
      }));
      toast({
        title: 'Éxito',
        description: 'Las asignaciones del profesor han sido guardadas.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'No se pudieron guardar las asignaciones.',
      });
    }
  };

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Gestionar Profesores</CardTitle>
          <CardDescription>Asigna grados a los profesores y gestiona sus responsabilidades.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Profesor</TableHead>
                <TableHead>Grados Asignados</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockTeachers.map(teacher => (
                <TableRow key={teacher.id}>
                  <TableCell className="font-medium">{teacher.name}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{(assignments[teacher.id as keyof typeof assignments] || []).length} grados</Badge>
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
          assignments={assignments[selectedTeacher.id as keyof typeof assignments] || []}
          allAssignments={assignments}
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
  allAssignments,
  onSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  teacher: Teacher;
  assignments: string[];
  allAssignments: Record<string, string[]>;
  onSave: (teacherId: string, gradeNames: string[]) => void;
}) {
  const [currentAssignments, setCurrentAssignments] = useState(assignments);
  const [selectedGrade, setSelectedGrade] = useState('');

  const handleAddGrade = () => {
    if (selectedGrade && !currentAssignments.includes(selectedGrade)) {
      setCurrentAssignments(prev => [...prev, selectedGrade]);
      setSelectedGrade('');
    }
  };

  const handleRemoveGrade = (gradeName: string) => {
    setCurrentAssignments(prev => prev.filter(name => name !== gradeName));
  };

  const handleSaveChanges = () => {
    onSave(teacher.id, currentAssignments);
    onClose();
  };
  
  const assignedGradesInSchool = useMemo(() => {
    return Object.entries(allAssignments).reduce<string[]>((acc, [teacherId, grades]) => {
      // Exclude grades assigned to the current teacher being edited
      if (teacherId !== teacher.id) {
        acc.push(...grades);
      }
      return acc;
    }, []);
  }, [allAssignments, teacher.id]);

  const availableGrades = allGrades.filter(grade => !assignedGradesInSchool.includes(grade) || currentAssignments.includes(grade));


  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Asignar Grados</DialogTitle>
          <DialogDescription>
            Gestionar los grados para el profesor <span className="font-semibold">{teacher.name}</span>.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Añadir nuevo grado</Label>
            <div className="flex gap-2">
              <Select value={selectedGrade} onValueChange={setSelectedGrade}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar un grado" />
                </SelectTrigger>
                <SelectContent>
                  {availableGrades.filter(g => !currentAssignments.includes(g)).map(grade => (
                    <SelectItem key={grade} value={grade}>
                      {grade}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button onClick={handleAddGrade} disabled={!selectedGrade}>
                <PlusCircle className="h-4 w-4" />
                <span className="sr-only">Añadir</span>
              </Button>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Grados asignados</Label>
            <div className="space-y-2 rounded-md border p-2">
                {currentAssignments.length > 0 ? (
                    currentAssignments.map(grade => (
                        <div key={grade} className="flex items-center justify-between">
                            <span>{grade}</span>
                            <Button variant="ghost" size="icon" onClick={() => handleRemoveGrade(grade)}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                                <span className="sr-only">Eliminar</span>
                            </Button>
                        </div>
                    ))
                ) : (
                    <p className="text-sm text-muted-foreground text-center py-2">No hay grados asignados.</p>
                )}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
          <Button type="button" onClick={handleSaveChanges}>
            Guardar Cambios
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
    