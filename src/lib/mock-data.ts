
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
  bimestre1: number;
  bimestre2: number;
  bimestre3: number;
  bimestre4: number;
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
  { studentId: '1', courseId: 'C1', bimestre1: 85, bimestre2: 90, bimestre3: 88, bimestre4: 92 },
  { studentId: '1', courseId: 'C2', bimestre1: 90, bimestre2: 95, bimestre3: 92, bimestre4: 89 },
  { studentId: '1', courseId: 'C3', bimestre1: 78, bimestre2: 82, bimestre3: 85, bimestre4: 80 },
  { studentId: '1', courseId: 'C4', bimestre1: 92, bimestre2: 88, bimestre3: 94, bimestre4: 91 },
  { studentId: '2', courseId: 'C1', bimestre1: 70, bimestre2: 75, bimestre3: 72, bimestre4: 78 },
  { studentId: '2', courseId: 'C2', bimestre1: 80, bimestre2: 82, bimestre3: 85, bimestre4: 88 },
  { studentId: '3', courseId: 'C1', bimestre1: 95, bimestre2: 98, bimestre3: 96, bimestre4: 100 },
  { studentId: '3', courseId: 'C2', bimestre1: 92, bimestre2: 94, bimestre3: 90, bimestre4: 95 },
  { studentId: '4', courseId: 'C3', bimestre1: 88, bimestre2: 85, bimestre3: 90, bimestre4: 92 },
  { studentId: '5', courseId: 'C4', bimestre1: 82, bimestre2: 80, bimestre3: 84, bimestre4: 88 },
];

export const mockNotifications: Notification[] = [
  { id: 'N1', title: 'Nuevas calificaciones publicadas', description: 'Las calificaciones del segundo bimestre de Matemáticas ya están disponibles.', date: 'hace 2 días'},
  { id: 'N2', title: 'Conferencias de padres y maestros', description: 'Las inscripciones para las conferencias de padres y maestros ya están abiertas para el próximo mes.', date: 'hace 4 días'},
  { id: 'N3', title: 'Feriado escolar', description: 'Recordatorio: No hay clases este próximo viernes por feriado nacional.', date: 'hace 1 semana'},
]

export const getAverage = (grades: Omit<Grade, 'studentId' | 'courseId'>) => {
    const gradeValues = Object.values(grades);
    const sum = gradeValues.reduce((a, b) => a + b, 0);
    return Math.round(sum / gradeValues.length) || 0;
}
