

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

export interface User {
    id: string;
    name: string;
    role: 'director' | 'teacher' | 'student';
    avatar: string;
}

export interface Message {
    id: string;
    senderId: string;
    text: string;
    timestamp: string;
}

export interface Conversation {
    id: string;
    participants: string[]; // array of user ids
    messages: Message[];
}


export const mockStudents: Student[] = [
  { id: '1', name: 'Ana Martinez', grade: '5to Grado' },
  { id: '2', name: 'Carlos Rodriguez', grade: '5to Grado' },
  { id: '3', name: 'Sofia Gomez', grade: '5to Grado' },
  { id: '4', name: 'Luis Hernandez', grade: '4to Grado' },
  { id: '5', name: 'Isabella Diaz', grade: '4to Grado' },
];

export const mockTeachers = [
    { id: 'T1', name: 'Sr. Juan Perez', role: 'teacher' as const },
    { id: 'T2', name: 'Sra. Maria Garcia', role: 'teacher' as const },
    { id: 'T3', name: 'Sra. Laura Morales', role: 'teacher' as const },
];

export const mockDirector = { id: 'D1', name: 'Director', role: 'director' as const };

export const mockUsers: User[] = [
    { id: '1', name: 'Ana Martinez', role: 'student', avatar: '/avatars/student.png' },
    ...mockTeachers.map(t => ({...t, avatar: '/avatars/teacher.png'})),
    { ...mockDirector, avatar: '/avatars/director.png' },
];


export const mockCourses: Course[] = [
    { id: 'C1', name: 'Matemáticas', teacher: 'Sr. Juan Perez' },
    { id: 'C2', name: 'Ciencias', teacher: 'Sra. Maria Garcia' },
    { id: 'C3', name: 'Historia', teacher: 'Sr. Juan Perez' },
    { id: 'C4', name: 'Lenguaje', teacher: 'Sra. Laura Morales' },
]

export const mockGrades: Grade[] = [
  { studentId: '1', courseId: 'C1', bimestre1: 90, bimestre2: 85, bimestre3: 88, bimestre4: 92 },
  { studentId: '1', courseId: 'C2', bimestre1: 82, bimestre2: 78, bimestre3: 80, bimestre4: 85 },
  { studentId: '1', courseId: 'C3', bimestre1: 88, bimestre2: 90, bimestre3: 85, bimestre4: 87 },
  { studentId: '1', courseId: 'C4', bimestre1: 92, bimestre2: 88, bimestre3: 90, bimestre4: 94 },
  { studentId: '2', courseId: 'C1', bimestre1: 70, bimestre2: 65, bimestre3: 68, bimestre4: 72 },
  { studentId: '2', courseId: 'C2', bimestre1: 75, bimestre2: 72, bimestre3: 70, bimestre4: 78 },
  { studentId: '3', courseId: 'C1', bimestre1: 95, bimestre2: 98, bimestre3: 92, bimestre4: 96 },
  { studentId: '3', courseId: 'C2', bimestre1: 93, bimestre2: 90, bimestre3: 88, bimestre4: 91 },
  { studentId: '4', courseId: 'C3', bimestre1: 80, bimestre2: 82, bimestre3: 78, bimestre4: 85 },
  { studentId: '5', courseId: 'C4', bimestre1: 85, bimestre2: 80, bimestre3: 82, bimestre4: 88 },
];

export const mockNotifications: Notification[] = [
  { id: 'N1', title: 'Nuevas calificaciones publicadas', description: 'Las calificaciones del segundo bimestre de Matemáticas ya están disponibles.', date: 'hace 2 días'},
  { id: 'N2', title: 'Conferencias de padres y maestros', description: 'Las inscripciones para las conferencias de padres y maestros ya están abiertas para el próximo mes.', date: 'hace 4 días'},
  { id: 'N3', title: 'Feriado escolar', description: 'Recordatorio: No hay clases este próximo viernes por feriado nacional.', date: 'hace 1 semana'},
]

export const mockConversations: Conversation[] = [
    {
        id: 'CONV1',
        participants: ['1', 'T1'], // Ana Martinez y Sr. Juan Perez
        messages: [
            { id: 'MSG1', senderId: '1', text: 'Hola Sr. Perez, tengo una pregunta sobre la tarea de matemáticas.', timestamp: 'hace 2 horas' },
            { id: 'MSG2', senderId: 'T1', text: 'Hola Ana, claro. ¿En qué te puedo ayudar?', timestamp: 'hace 1 hora' },
        ],
    },
    {
        id: 'CONV2',
        participants: ['1', 'D1'], // Ana Martinez y Director
        messages: [
            { id: 'MSG3', senderId: '1', text: 'Estimado Director, quería consultar sobre el próximo evento escolar.', timestamp: 'hace 1 día' },
        ],
    },
    {
        id: 'CONV3',
        participants: ['2', 'T2'], // Carlos Rodriguez y Sra. Maria Garcia
        messages: [
            { id: 'MSG4', senderId: '2', text: 'Sra. Garcia, ¿podría revisar mi proyecto de ciencias?', timestamp: 'hace 3 horas' },
        ],
    },
     {
        id: 'CONV4',
        participants: ['D1', 'T1'], // Director y Sr. Juan Perez
        messages: [
            { id: 'MSG5', senderId: 'D1', text: 'Juan, necesito el reporte de notas de 5to grado para mañana.', timestamp: 'hace 5 horas' },
             { id: 'MSG6', senderId: 'T1', text: 'Entendido, Director. Lo tendrá a primera hora.', timestamp: 'hace 4 horas' },
        ],
    }
]

export const getAverage = (grade: Omit<Grade, 'studentId' | 'courseId'>) => {
    const sum = grade.bimestre1 + grade.bimestre2 + grade.bimestre3 + grade.bimestre4;
    return Math.round(sum / 4) || 0;
}
