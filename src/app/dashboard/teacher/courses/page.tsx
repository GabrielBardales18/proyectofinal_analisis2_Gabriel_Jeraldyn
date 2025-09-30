
'use client'

import { useMemo } from 'react';
import { BookOpen } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { mockCourses, mockStudents, mockGrades, teacherGradeAssignments, gradeCourseAssignments, mockTeachers } from '@/lib/mock-data';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';

const currentTeacherId = 'T1';

export default function CoursesPage() {

  const teacher = mockTeachers.find(t => t.id === currentTeacherId);

  const teacherCourses = useMemo(() => {
    const assignedGrades = teacherGradeAssignments[currentTeacherId] || [];
    const courseIds = new Set<string>();
    assignedGrades.forEach(grade => {
        const coursesForGrade = gradeCourseAssignments[grade] || [];
        coursesForGrade.forEach(courseId => courseIds.add(courseId));
    });
    return mockCourses.filter(course => courseIds.has(course.id));
  }, []);

  const coursesWithStudentCount = teacherCourses.map(course => {
    const studentIds = new Set(mockGrades.filter(g => g.courseId === course.id).map(g => g.studentId));
    return {
      ...course,
      studentCount: studentIds.size,
    }
  });

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
            <CardTitle>Mis Cursos</CardTitle>
            <CardDescription>Explore los cursos que imparte y los estudiantes matriculados en cada uno.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {coursesWithStudentCount.map(course => (
              <Card key={course.id}>
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <div className="rounded-lg bg-primary p-3 text-primary-foreground">
                            <BookOpen className="h-6 w-6" />
                        </div>
                        <div>
                            <CardTitle>{course.name}</CardTitle>
                            <CardDescription>{teacher?.name}</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center">
                    <div className="flex -space-x-2 overflow-hidden">
                       {mockStudents.slice(0, 3).map(student => (
                          <Avatar key={student.id} className="h-8 w-8 border-2 border-background">
                            <AvatarImage src={`https://placehold.co/100x100.png`} data-ai-hint="student avatar" />
                            <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                       ))}
                    </div>
                    <Badge variant="secondary">{course.studentCount} estudiantes</Badge>
                  </div>
                </CardContent>
                 <div className="p-6 pt-0">
                    <Link href={`/dashboard/teacher/course/${course.id}`} className="w-full">
                        <Button variant="outline" className="w-full">Ver detalles del curso</Button>
                    </Link>
                </div>
              </Card>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
