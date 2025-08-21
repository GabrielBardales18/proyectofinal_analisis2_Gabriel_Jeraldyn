import { Bell, BookOpen, PenSquare, PlusCircle, Users } from 'lucide-react';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { getAverage, mockCourses, mockGrades, mockStudents } from '@/lib/mock-data';

export default function TeacherDashboard() {
  const combinedData = mockGrades.map((grade) => {
    const student = mockStudents.find((s) => s.id === grade.studentId);
    const course = mockCourses.find((c) => c.id === grade.courseId);
    const average = getAverage(grade);
    return { ...grade, studentName: student?.name, courseName: course?.name, average };
  });

  return (
    <div className="grid gap-6">
       <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de estudiantes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStudents.length}</div>
            <p className="text-xs text-muted-foreground">Gestionando estudiantes en todos los cursos</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cursos asignados</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockCourses.length}</div>
            <p className="text-xs text-muted-foreground">Cursos totales que estás impartiendo</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Notificaciones enviadas</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5</div>
            <p className="text-xs text-muted-foreground">Este año académico</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Calificaciones de los estudiantes</CardTitle>
            <CardDescription>Ver y gestionar las calificaciones de los estudiantes para sus cursos.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Estudiante</TableHead>
                  <TableHead>Curso</TableHead>
                  <TableHead className="text-center">Prom.</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {combinedData.map((data) => (
                  <TableRow key={`${data.studentId}-${data.courseId}`}>
                    <TableCell className="font-medium">{data.studentName}</TableCell>
                    <TableCell>{data.courseName}</TableCell>
                    <TableCell className="text-center">
                       <Badge variant={data.average >= 80 ? 'default' : data.average >= 60 ? 'secondary' : 'destructive'} 
                              className={data.average >= 80 ? 'bg-green-500 hover:bg-green-600' : data.average < 60 ? '' : 'bg-yellow-500 text-black hover:bg-yellow-600'}>
                        {data.average}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <EditGradeDialog grade={data} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Enviar notificación</CardTitle>
            <CardDescription>Transmitir un mensaje a todos los estudiantes y padres.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="space-y-2">
              <Label htmlFor="title">Título</Label>
              <Input id="title" placeholder="Ej: Calificaciones publicadas" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="message">Mensaje</Label>
              <Textarea id="message" placeholder="Escribe tu mensaje aquí." className="min-h-[120px]" />
            </div>
            <Button className="w-full">
              <Bell className="mr-2 h-4 w-4" />
              Enviar Notificación
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function EditGradeDialog({ grade }: { grade: any }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <PenSquare className="h-4 w-4" />
          <span className="sr-only">Editar calificación</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Editar calificaciones para {grade.studentName}</DialogTitle>
          <DialogDescription>Curso: {grade.courseName}. Realice cambios en las calificaciones aquí.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="b1" className="text-right">Bimestre 1</Label>
            <Input id="b1" defaultValue={grade.bimestre1} className="col-span-3" type="number" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="b2" className="text-right">Bimestre 2</Label>
            <Input id="b2" defaultValue={grade.bimestre2} className="col-span-3" type="number" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="b3" className="text-right">Bimestre 3</Label>
            <Input id="b3" defaultValue={grade.bimestre3} className="col-span-3" type="number" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="b4" className="text-right">Bimestre 4</Label>
            <Input id="b4" defaultValue={grade.bimestre4} className="col-span-3" type="number" />
          </div>
        </div>
        <DialogFooter>
          <Button type="submit">Guardar cambios</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
