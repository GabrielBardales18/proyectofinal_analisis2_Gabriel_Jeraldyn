
'use client'

import { useContext, useMemo } from 'react';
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
import { Grade, calculateBimesterScore } from '@/lib/mock-data';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { GradesContext } from '@/context/GradesContext';
import { CoursesContext } from '@/context/CoursesContext';
import { StudentsContext } from '@/context/StudentsContext';
import { UsersContext } from '@/context/UsersContext';
import { useFirestore, useCollection, WithId, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';

type TeacherAssignment = {
  gradeIds: string[];
};

type GradeAssignment = {
  courseIds: string[];
};


type GradeWithStudentInfo = Grade & {
    studentName?: string;
    studentGrade?: string;
    average: number;
}

export default function CourseDetailPage() {
  const params = useParams();
  const courseId = params.courseId as string;
  const { courses } = useContext(CoursesContext);
  const { students } = useContext(StudentsContext);
  const { users } = useContext(UsersContext);
  const course = courses.find(c => c.id === courseId);
  const { grades } = useContext(GradesContext);

  const firestore = useFirestore();
  const teacherAssignmentsCollection = useMemoFirebase(() => firestore ? collection(firestore, 'teacherAssignments') : null, [firestore]);
  const { data: teacherAssignmentsData } = useCollection<TeacherAssignment>(teacherAssignmentsCollection);
  const gradeAssignmentsCollection = useMemoFirebase(() => firestore ? collection(firestore, 'gradeAssignments') : null, [firestore]);
  const { data: gradeAssignmentsData } = useCollection<GradeAssignment>(gradeAssignmentsCollection);


  const courseGrades = useMemo(() => grades.filter(g => g.courseId === courseId), [grades, courseId]);

  const getAverage = (grade: Omit<Grade, 'studentId' | 'courseId'>) => {
    const bimester1Score = calculateBimesterScore(grade.bimestre1);
    const bimester2Score = calculateBimesterScore(grade.bimestre2);
    const bimester3Score = calculateBimesterScore(grade.bimestre3);
    const bimester4Score = calculateBimesterScore(grade.bimestre4);
    
    const sum = bimester1Score + bimester2Score + bimester3Score + bimester4Score;
    return Math.round(sum / 4) || 0;
  }

  const combinedData: GradeWithStudentInfo[] = useMemo(() => courseGrades.map((grade) => {
    const student = students.find((s) => s.id === grade.studentId);
    const average = getAverage(grade);
    return { ...grade, studentName: student?.name, studentGrade: student?.grade, average };
  }), [courseGrades, students]);

  const teacherName = useMemo(() => {
    if (!gradeAssignmentsData || !teacherAssignmentsData || !courseId) return 'No asignado';
    
    let gradeName = '';
    for (const assignment of gradeAssignmentsData) {
        if (assignment.courseIds.includes(courseId)) {
            gradeName = assignment.id;
            break;
        }
    }

    if (!gradeName) return 'No asignado';

    let teacherId = '';
    for (const assignment of teacherAssignmentsData) {
        if (assignment.gradeIds.includes(gradeName)) {
            teacherId = assignment.id;
            break;
        }
    }

    if (!teacherId) return 'No asignado';

    const teacher = users.find(u => u.id === teacherId);
    return teacher?.name || 'No asignado';
  }, [courseId, gradeAssignmentsData, teacherAssignmentsData, users]);


  if (!course) {
    // This can happen briefly on first load
    return <div>Cargando...</div>;
  }

  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" asChild>
                <Link href="/dashboard/director/courses">
                    <ArrowLeft className="h-4 w-4" />
                    <span className="sr-only">Atrás</span>
                </Link>
            </Button>
            <div>
                <h1 className="text-2xl font-bold">{course.name}</h1>
                <p className="text-muted-foreground">Impartido por {teacherName}</p>
            </div>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Estudiantes matriculados</CardTitle>
          <CardDescription>Rendimiento de los estudiantes en este curso.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Estudiante</TableHead>
                <TableHead>Grado</TableHead>
                <TableHead className="text-center">Prom.</TableHead>
                <TableHead className="text-center">Bim. 1</TableHead>
                <TableHead className="text-center">Bim. 2</TableHead>
                <TableHead className="text-center">Bim. 3</TableHead>
                <TableHead className="text-center">Bim. 4</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {combinedData.map((data) => (
                <TableRow key={data.studentId}>
                    <TableCell className="font-medium flex items-center gap-3">
                        <Avatar className="h-8 w-8 border-2 border-background">
                            <AvatarFallback>{data.studentName?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        {data.studentName}
                    </TableCell>
                  <TableCell>{data.studentGrade}</TableCell>
                   <TableCell className="text-center">
                     <Badge variant={data.average >= 80 ? 'default' : data.average >= 60 ? 'secondary' : 'destructive'} 
                            className={data.average >= 80 ? 'bg-green-500 hover:bg-green-600' : data.average < 60 ? '' : 'bg-yellow-500 text-black hover:bg-yellow-600'}>
                      {data.average}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">{calculateBimesterScore(data.bimestre1)}</TableCell>
                  <TableCell className="text-center">{calculateBimesterScore(data.bimestre2)}</TableCell>
                  <TableCell className="text-center">{calculateBimesterScore(data.bimestre3)}</TableCell>
                  <TableCell className="text-center">{calculateBimesterScore(data.bimestre4)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

    