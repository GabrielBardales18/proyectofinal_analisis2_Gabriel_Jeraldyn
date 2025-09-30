
'use client'

import { useState, useMemo, useEffect, useContext } from 'react';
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
import { mockCourses, mockGrades, mockStudents, AttendanceRecord, AttendanceStatus } from '@/lib/mock-data';
import { Calendar as CalendarIcon, Save, CheckCheck, FileDown } from 'lucide-react';
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { format } from "date-fns"
import { es } from 'date-fns/locale'
import { useSearchParams } from 'next/navigation';
import { AttendanceContext } from '@/context/AttendanceContext';

const currentTeacherName = 'Sr. Juan Perez';

export default function TeacherStudentsPage() {
    const searchParams = useSearchParams();
    const courseIdFromQuery = searchParams.get('courseId');
    const teacherCourses = mockCourses.filter(course => course.teacher === currentTeacherName);

    const [selectedCourse, setSelectedCourse] = useState(courseIdFromQuery || (teacherCourses.length > 0 ? teacherCourses[0].id : ''));
    const [date, setDate] = useState<Date>(new Date());
    const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
    
    const { dailyAttendances, saveAttendance } = useContext(AttendanceContext);

    const studentsInCourse = useMemo(() => {
        if (!selectedCourse) return [];
        const studentIdsInCourse = new Set(
            mockGrades
                .filter(grade => grade.courseId === selectedCourse)
                .map(grade => grade.studentId)
        );
        return mockStudents.filter(student => studentIdsInCourse.has(student.id));
    }, [selectedCourse]);

    useEffect(() => {
        if (courseIdFromQuery) {
            setSelectedCourse(courseIdFromQuery);
        }
    }, [courseIdFromQuery]);
    
    useEffect(() => {
        if (!selectedCourse || !date) return;

        const dateString = format(date, 'yyyy-MM-dd');
        const todaysAttendance = dailyAttendances.find(
            att => att.courseId === selectedCourse && att.date === dateString
        );

        if (todaysAttendance) {
            setAttendanceRecords(todaysAttendance.records);
        } else {
            // If no record found for the day, initialize with all students present
            const initialRecords = studentsInCourse.map(student => ({
                studentId: student.id,
                status: 'presente' as AttendanceStatus,
            }));
            setAttendanceRecords(initialRecords);
        }

    }, [selectedCourse, date, studentsInCourse, dailyAttendances]);
    
    const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
        setAttendanceRecords(prev => {
            const existingRecord = prev.find(att => att.studentId === studentId);
            if (existingRecord) {
                return prev.map(att => 
                    att.studentId === studentId ? { ...att, status } : att
                );
            }
            // This case should ideally not be hit if initialized correctly
            return [...prev, { studentId, status }];
        });
    };
    
    const handleCourseChange = (courseId: string) => {
        setSelectedCourse(courseId);
    }

    const handleMarkAllPresent = () => {
        setAttendanceRecords(studentsInCourse.map(student => ({ studentId: student.id, status: 'presente' })));
    }

    const handleSaveAttendance = () => {
        if (!selectedCourse || !date) return;
        
        saveAttendance({
            courseId: selectedCourse,
            date: format(date, "yyyy-MM-dd"),
            records: attendanceRecords,
        });
        alert('Asistencia guardada exitosamente');
    };

    return (
        <div className="grid gap-6">
            <Card>
                <CardHeader className="flex flex-row justify-between items-center">
                    <div>
                        <CardTitle>Estudiantes y Asistencia</CardTitle>
                        <CardDescription>
                            Selecciona un curso y una fecha para registrar o consultar la asistencia.
                        </CardDescription>
                    </div>
                     <Button variant="outline">
                        <FileDown className="mr-2 h-4 w-4" />
                        Generar Reporte de Asistencia
                    </Button>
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
                                    {teacherCourses.map(course => (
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
                                                    value={attendanceRecords.find(a => a.studentId === student.id)?.status || 'presente'}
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
                                <Button onClick={handleSaveAttendance} disabled={studentsInCourse.length === 0}>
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
