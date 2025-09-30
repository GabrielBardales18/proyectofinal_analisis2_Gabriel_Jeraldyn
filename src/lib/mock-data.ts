

export interface Student {
  id: string;
  name: string;
  grade: string;
}

export interface Course {
  id: string;
  name:string;
  teacher: string;
}

export interface Grade {
  studentId: string;
  courseId: string;
  actividades: number;
  parcial: number;
  examenFinal: number;
}

export interface Notification {
  id: string;
  title: string;
  description: string;
  date: string;
}

export type AttendanceStatus = 'presente' | 'ausente' | 'tardanza_justificada' | 'tardanza_no_justificada';

export interface Attendance {
    studentId: string;
    status: AttendanceStatus;
}


export const mockStudents: Student[] = [
  { id: '1', name: 'Ana Martinez', grade: '5to Grado' },
  { id: '2', name: 'Carlos Rodriguez', grade: '5to Grado' },
  { id: '3', name: 'Sofia Gomez', grade: '5to Grado' },
  { id: '4', name: 'Luis Hernandez', grade: '4to Grado' },
  { id: '5', name: 'Isabella Diaz', grade: '4to Grado' },
];

export const mockCourses: Course[] = [
    { id: 'C1', name: 'Matemáticas', teacher: 'Sr. Juan Perez' },
    { id: 'C2', name: 'Ciencias', teacher: 'Sra. Maria Garcia' },
    { id: 'C3', name: 'Historia', teacher: 'Sr. Juan Perez' },
    { id: 'C4', name: 'Lenguaje', teacher: 'Sra. Laura Morales' },
]

export const mockGrades: Grade[] = [
  { studentId: '1', courseId: 'C1', actividades: 85, parcial: 90, examenFinal: 88 },
  { studentId: '1', courseId: 'C2', actividades: 90, parcial: 95, examenFinal: 92 },
  { studentId: '1', courseId: 'C3', actividades: 78, parcial: 82, examenFinal: 85 },
  { studentId: '1', courseId: 'C4', actividades: 92, parcial: 88, examenFinal: 94 },
  { studentId: '2', courseId: 'C1', actividades: 70, parcial: 75, examenFinal: 72 },
  { studentId: '2', courseId: 'C2', actividades: 80, parcial: 82, examenFinal: 85 },
  { studentId: '3', courseId: 'C1', actividades: 95, parcial: 98, examenFinal: 96 },
  { studentId: '3', courseId: 'C2', actividades: 92, parcial: 94, examenFinal: 90 },
  { studentId: '4', courseId: 'C3', actividades: 88, parcial: 85, examenFinal: 90 },
  { studentId: '5', courseId: 'C4', actividades: 82, parcial: 80, examenFinal: 84 },
];

export const mockNotifications: Notification[] = [
  { id: 'N1', title: 'Nuevas calificaciones publicadas', description: 'Las calificaciones del segundo bimestre de Matemáticas ya están disponibles.', date: 'hace 2 días'},
  { id: 'N2', title: 'Conferencias de padres y maestros', description: 'Las inscripciones para las conferencias de padres y maestros ya están abiertas para el próximo mes.', date: 'hace 4 días'},
  { id: 'N3', title: 'Feriado escolar', description: 'Recordatorio: No hay clases este próximo viernes por feriado nacional.', date: 'hace 1 semana'},
]

// Ponderación: Actividades 30%, Parcial 30%, Examen Final 40%
export const getAverage = (grade: Omit<Grade, 'studentId' | 'courseId'>) => {
    const weightedSum = (grade.actividades * 0.3) + (grade.parcial * 0.3) + (grade.examenFinal * 0.4);
    return Math.round(weightedSum) || 0;
}
