
'use client'

import { useState, useMemo, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { mockCourses, mockGrades, mockStudents, Student, Attendance, AttendanceStatus } from '@/lib/mock-data';
import { Calendar as CalendarIcon, Save, CheckCheck } from 'lucide-react';
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { format } from "date-fns"
import { es } from 'date-fns/locale'
import { useSearchParams } from 'next/navigation';

export default function TeacherStudentsPage() {
    const searchParams = useSearchParams();
    const courseIdFromQuery = searchParams.get('courseId');

    const [selectedCourse, setSelectedCourse] = useState(courseIdFromQuery || '');
    const [date, setDate] = useState<Date>(new Date());
    const [attendance, setAttendance] = useState<Attendance[]>([]);

    useEffect(() => {
        if (courseIdFromQuery) {
            setSelectedCourse(courseIdFromQuery);
        }
    }, [courseIdFromQuery]);

    const studentsInCourse = useMemo(() => {
        if (!selectedCourse) return [];

        const studentIdsInCourse = new Set(
            mockGrades
                .filter(grade => grade.courseId === selectedCourse)
                .map(grade => grade.studentId)
        );

        return mockStudents.filter(student => studentIdsInCourse.has(student.id));

    }, [selectedCourse]);
    
    const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
        setAttendance(prev => {
            const existingRecord = prev.find(att => att.studentId === studentId);
            if (existingRecord) {
                return prev.map(att => 
                    att.studentId === studentId ? { ...att, status } : att
                );
            }
            return [...prev, { studentId, status }];
        });
    };
    
    const handleCourseChange = (courseId: string) => {
        setSelectedCourse(courseId);
        const newStudentsInCourse = mockStudents.filter(student => 
            mockGrades.some(g => g.courseId === courseId && g.studentId === student.id)
        );
        // Initialize attendance for the new course
        setAttendance(newStudentsInCourse.map(student => ({ studentId: student.id, status: 'presente' })));
    }

    const handleMarkAllPresent = () => {
        setAttendance(studentsInCourse.map(student => ({ studentId: student.id, status: 'presente' })));
    }

    const handleSaveAttendance = () => {
        // Here you would typically send the data to your backend
        console.log('Guardando asistencia:', {
            courseId: selectedCourse,
            date: format(date, "PPP", { locale: es }),
            attendance,
        });
        alert('Asistencia guardada exitosamente (simulación)');
    };
    
    // Initialize attendance when studentsInCourse changes
    useMemo(() => {
        setAttendance(studentsInCourse.map(student => ({ studentId: student.id, status: 'presente' })));
    }, [studentsInCourse]);


    return (
        <div className="grid gap-6">
            <Card>
                <CardHeader>
                    <CardTitle>Estudiantes y Asistencia</CardTitle>
                    <CardDescription>
                        Selecciona un curso y una fecha para ver los estudiantes y registrar la asistencia.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="mb-6 flex flex-col sm:flex-row gap-4">
                        <div className='flex-1'>
                            <p className="text-sm font-medium mb-2">Curso</p>
                             <Select value={selectedCourse} onValueChange={handleCourseChange}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Seleccione un curso" />
                                </SelectTrigger>
                                <SelectContent>
                                    {mockCourses.map(course => (
                                        <SelectItem key={course.id} value={course.id}>{course.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className='flex-1'>
                            <p className="text-sm font-medium mb-2">Fecha</p>
                            <Popover>
                                <PopoverTrigger asChild>
                                <Button
                                    variant={"outline"}
                                    className="w-full justify-start text-left font-normal"
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {date ? format(date, "PPP", { locale: es }) : <span>Seleccione una fecha</span>}
                                </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                <Calendar
                                    mode="single"
                                    selected={date}
                                    onSelect={(d) => setDate(d || new Date())}
                                    initialFocus
                                    locale={es}
                                />
                                </PopoverContent>
                            </Popover>
                        </div>
                    </div>
                    {selectedCourse && (
                        <>
                            <div className="mb-4 flex justify-end">
                                <Button variant="secondary" onClick={handleMarkAllPresent}>
                                    <CheckCheck className="mr-2 h-4 w-4" />
                                    Marcar todos como presentes
                                </Button>
                            </div>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Estudiante</TableHead>
                                        <TableHead>Grado</TableHead>
                                        <TableHead className="w-[250px] text-right">Estado de Asistencia</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {studentsInCourse.map(student => (
                                        <TableRow key={student.id}>
                                            <TableCell className="font-medium">{student.name}</TableCell>
                                            <TableCell>{student.grade}</TableCell>
                                            <TableCell className="text-right">
                                                <Select 
                                                    value={attendance.find(a => a.studentId === student.id)?.status || 'presente'}
                                                    onValueChange={(status) => handleStatusChange(student.id, status as AttendanceStatus)}
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="presente">Presente</SelectItem>
                                                        <SelectItem value="ausente">Ausente</SelectItem>
                                                        <SelectItem value="tardanza_justificada">Tardanza justificada</SelectItem>
                                                        <SelectItem value="tardanza_no_justificada">Tardanza no justificada</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                            <div className="mt-6 flex justify-end">
                                <Button onClick={handleSaveAttendance}>
                                    <Save className="mr-2 h-4 w-4" />
                                    Guardar Asistencia
                                </Button>
                            </div>
                        </>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

    