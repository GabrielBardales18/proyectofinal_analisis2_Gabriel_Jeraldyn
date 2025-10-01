

export interface Student {
  id: string;
  name: string;
  grade: string;
  status: 'active' | 'inactive';
  email: string;
  password?: string; // Should be handled securely in a real app
  parentName?: string;
  birthCertificate?: string;
  enrollmentYear?: number;
}

export interface Course {
  id: string;
  name:string;
}

export interface BimesterGrade {
    actividades: number;
    parcial: number;
    examen: number;
}

export interface Grade {
  studentId: string;
  courseId: string;
  bimestre1: BimesterGrade;
  bimestre2: BimesterGrade;
  bimestre3: BimesterGrade;
  bimestre4: BimesterGrade;
}

export interface Notification {
  id: string;
  title: string;
  description: string;
  date: string;
  senderId: string; // ID of the user who sent the notification
  recipient: {
    type: 'all' | 'course' | 'teacher';
    id: string; // 'all', courseId, or teacherId
  };
}

export type AttendanceStatus = 'presente' | 'ausente' | 'tardanza_justificada' | 'tardanza_no_justificada';

export interface AttendanceRecord {
    studentId: string;
    status: AttendanceStatus;
}

export interface DailyAttendance {
    courseId: string;
    date: string; // YYYY-MM-DD
    records: AttendanceRecord[];
}


export interface User {
    id: string;
    name: string;
    role: 'admin' | 'director' | 'teacher' | 'student';
    status: 'active' | 'inactive';
    avatar?: string;
    email: string;
    password?: string;
}

export interface Teacher extends User {
    role: 'teacher';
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

export interface CalendarEvent {
    id: string;
    title: string;
    date: Date;
    description?: string;
    category: 'reunion' | 'academico' | 'feriado' | 'actividad';
}


export const mockStudents: Student[] = [
  { id: '1111222220101', name: 'Ana Martinez', grade: 'Quinto Grado', status: 'active', email: 'ana.martinez@email.com', password: 'password123', parentName: 'Maria Garcia', birthCertificate: '1111222220101', enrollmentYear: 2024 },
  { id: '2222333330101', name: 'Carlos Rodriguez', grade: 'Quinto Grado', status: 'active', email: 'carlos.rodriguez@email.com', password: 'password123', parentName: 'Jose Rodriguez', birthCertificate: '2222333330101', enrollmentYear: 2024 },
  { id: '3333444440101', name: 'Sofia Gomez', grade: 'Quinto Grado', status: 'active', email: 'sofia.gomez@email.com', password: 'password123', parentName: 'Laura Gomez', birthCertificate: '3333444440101', enrollmentYear: 2024 },
  { id: '4444555550101', name: 'Luis Hernandez', grade: 'Cuarto Grado', status: 'active', email: 'luis.hernandez@email.com', password: 'password123', parentName: 'Pedro Hernandez', birthCertificate: '4444555550101', enrollmentYear: 2023 },
  { id: '5555666660101', name: 'Isabella Diaz', grade: 'Cuarto Grado', status: 'active', email: 'isabella.diaz@email.com', password: 'password123', parentName: 'Ana Diaz', birthCertificate: '5555666660101', enrollmentYear: 2023 },
  { id: '6666777770101', name: 'Mateo González', grade: 'Primer Grado', status: 'inactive', email: 'mateo.gonzalez@email.com', password: 'password123', parentName: 'Carlos González', birthCertificate: '6666777770101', enrollmentYear: 2024 },
  { id: '7777888880101', name: 'Valentina Pérez', grade: 'Primer Grado', status: 'active', email: 'valentina.perez@email.com', password: 'password123', parentName: 'Lucía Pérez', birthCertificate: '7777888880101', enrollmentYear: 2024 },
  { id: '8888999990101', name: 'Sebastián Ramírez', grade: 'Segundo Grado', status: 'inactive', email: 'sebastian.ramirez@email.com', password: 'password123', parentName: 'Javier Ramírez', birthCertificate: '8888999990101', enrollmentYear: 2023 },
  { id: '9999000000101', name: 'Camila Torres', grade: 'Segundo Grado', status: 'active', email: 'camila.torres@email.com', password: 'password123', parentName: 'Mónica Torres', birthCertificate: '9999000000101', enrollmentYear: 2023 },
  { id: '1010111110101', name: 'Benjamín Flores', grade: 'Tercer Grado', status: 'active', email: 'benjamin.flores@email.com', password: 'password123', parentName: 'Ricardo Flores', birthCertificate: '1010111110101', enrollmentYear: 2024 },
  { id: '1212222220101', name: 'Julieta Morales', grade: 'Tercer Grado', status: 'active', email: 'julieta.morales@email.com', password: 'password123', parentName: 'Silvia Morales', birthCertificate: '1212222220101', enrollmentYear: 2023 },
  { id: '1313333330101', name: 'Daniel Castillo', grade: 'Sexto Grado', status: 'active', email: 'daniel.castillo@email.com', password: 'password123', parentName: 'Roberto Castillo', birthCertificate: '1313333330101', enrollmentYear: 2024 },
  { id: '1414444440101', name: 'Victoria Cruz', grade: 'Sexto Grado', status: 'inactive', email: 'victoria.cruz@email.com', password: 'password123', parentName: 'Gabriela Cruz', birthCertificate: '1414444440101', enrollmentYear: 2023 },
];


export const mockTeachers: Teacher[] = [
    { id: 'T1', name: 'Sr. Juan Perez', role: 'teacher', avatar: '/avatars/teacher.png', email: 'juan.perez@email.com', password: 'password123', status: 'active' },
    { id: 'T2', name: 'Sra. Maria Garcia', role: 'teacher', avatar: '/avatars/teacher.png', email: 'maria.garcia@email.com', password: 'password123', status: 'active' },
    { id: 'T3', name: 'Sra. Laura Morales', role: 'teacher', avatar: '/avatars/teacher.png', email: 'laura.morales@email.com', password: 'password123', status: 'inactive' },
];

export const mockDirector: User = { id: 'D1', name: 'Director', role: 'director', email: 'director@email.com', password: 'password123', status: 'active' };

export const mockAdmin: User = { id: 'A1', name: 'Admin', role: 'admin', email: 'admin@escolares.com', password: 'Admin123!', status: 'active' };


export const mockUsers: User[] = [
    ...mockStudents.map(s => ({...s, role: 'student' as const, avatar: '/avatars/student.png' })),
    ...mockTeachers,
    { ...mockDirector, avatar: '/avatars/director.png' },
    mockAdmin,
];


export const mockCourses: Course[] = [
    { id: 'C1', name: 'Matemáticas' },
    { id: 'C2', name: 'Ciencias' },
    { id: 'C3', name: 'Historia' },
    { id: 'C4', name: 'Lenguaje' },
    { id: 'C5', name: 'Educación Física' },
    { id: 'C6', name: 'Arte' },
]

export const allGrades = [
    "Primer Grado", "Segundo Grado", "Tercer Grado", "Cuarto Grado", "Quinto Grado", "Sexto Grado"
];

export const gradeCourseAssignments: Record<string, string[]> = {
    'Primer Grado': ['C1', 'C4', 'C5', 'C6'],
    'Segundo Grado': ['C1', 'C4', 'C5', 'C6'],
    'Tercer Grado': ['C1', 'C2', 'C4', 'C5'],
    'Cuarto Grado': ['C1', 'C2', 'C3', 'C4'],
    'Quinto Grado': ['C1', 'C2', 'C3', 'C4'],
    'Sexto Grado': ['C1', 'C2', 'C3', 'C4'],
};

export const teacherGradeAssignments: Record<string, string[]> = {
    'T1': ['Cuarto Grado', 'Quinto Grado'], // Sr. Juan Perez
    'T2': ['Sexto Grado'],       // Sra. Maria Garcia
    'T3': ['Primer Grado', 'Segundo Grado', 'Tercer Grado'], // Sra. Laura Morales
};

// Helper function to get a teacher for a course based on grade assignments
export const getTeacherForCourse = (courseId: string, studentGrade: string): string => {
    // Check if the course is assigned to the grade
    const coursesForGrade = gradeCourseAssignments[studentGrade] || [];
    if (!coursesForGrade.includes(courseId)) {
        return 'No asignado';
    }

    // Find which teacher is assigned to that grade
    for (const teacherId in teacherGradeAssignments) {
        const assignedGrades = teacherGradeAssignments[teacherId];
        if (assignedGrades.includes(studentGrade)) {
            const teacher = mockTeachers.find(t => t.id === teacherId);
            return teacher ? teacher.name : 'No asignado';
        }
    }
    
    return 'No asignado';
};


export const mockGrades: Grade[] = [
  // Notas de Ana Martinez (id: 1111222220101, 5to Grado)
  { studentId: '1111222220101', courseId: 'C1', bimestre1: { actividades: 65, parcial: 8, examen: 15 }, bimestre2: { actividades: 60, parcial: 7, examen: 18 }, bimestre3: { actividades: 62, parcial: 9, examen: 17 }, bimestre4: { actividades: 65, parcial: 10, examen: 20 } },
  { studentId: '1111222220101', courseId: 'C2', bimestre1: { actividades: 55, parcial: 7, examen: 12 }, bimestre2: { actividades: 58, parcial: 8, examen: 15 }, bimestre3: { actividades: 60, parcial: 6, examen: 13 }, bimestre4: { actividades: 55, parcial: 7, examen: 16 } },
  { studentId: '1111222220101', courseId: 'C3', bimestre1: { actividades: 68, parcial: 8, examen: 18 }, bimestre2: { actividades: 70, parcial: 9, examen: 15 }, bimestre3: { actividades: 65, parcial: 8, examen: 16 }, bimestre4: { actividades: 67, parcial: 7, examen: 17 } },
  { studentId: '1111222220101', courseId: 'C4', bimestre1: { actividades: 70, parcial: 10, examen: 18 }, bimestre2: { actividades: 68, parcial: 9, examen: 18 }, bimestre3: { actividades: 69, parcial: 8, examen: 19 }, bimestre4: { actividades: 70, parcial: 9, examen: 20 } },
  // Notas de Carlos Rodriguez (id: 2222333330101, 5to Grado)
  { studentId: '2222333330101', courseId: 'C1', bimestre1: { actividades: 40, parcial: 5, examen: 10 }, bimestre2: { actividades: 45, parcial: 6, examen: 12 }, bimestre3: { actividades: 42, parcial: 4, examen: 11 }, bimestre4: { actividades: 48, parcial: 5, examen: 13 } },
  { studentId: '2222333330101', courseId: 'C2', bimestre1: { actividades: 50, parcial: 6, examen: 12 }, bimestre2: { actividades: 52, parcial: 7, examen: 10 }, bimestre3: { actividades: 48, parcial: 5, examen: 11 }, bimestre4: { actividades: 51, parcial: 6, examen: 14 } },
  // Notas de Sofia Gomez (id: 3333444440101, 5to Grado)
  { studentId: '3333444440101', courseId: 'C1', bimestre1: { actividades: 68, parcial: 9, examen: 20 }, bimestre2: { actividades: 65, parcial: 8, examen: 18 }, bimestre3: { actividades: 60, parcial: 10, examen: 19 }, bimestre4: { actividades: 65, parcial: 9, examen: 20 } },
  { studentId: '3333444440101', courseId: 'C2', bimestre1: { actividades: 69, parcial: 9, examen: 18 }, bimestre2: { actividades: 70, parcial: 8, examen: 20 }, bimestre3: { actividades: 68, parcial: 9, examen: 19 }, bimestre4: { actividades: 69, parcial: 10, examen: 20 } },
  // Notas de Luis Hernandez (id: 4444555550101, 4to Grado)
  { studentId: '4444555550101', courseId: 'C1', bimestre1: { actividades: 55, parcial: 8, examen: 18 }, bimestre2: { actividades: 60, parcial: 7, examen: 15 }, bimestre3: { actividades: 58, parcial: 9, examen: 16 }, bimestre4: { actividades: 62, parcial: 8, examen: 17 } },
  { studentId: '4444555550101', courseId: 'C2', bimestre1: { actividades: 60, parcial: 8, examen: 12 }, bimestre2: { actividades: 55, parcial: 7, examen: 15 }, bimestre3: { actividades: 62, parcial: 9, examen: 13 }, bimestre4: { actividades: 65, parcial: 8, examen: 16 } },
  // Notas de Isabella Diaz (id: 5555666660101, 4to Grado)
  { studentId: '5555666660101', courseId: 'C3', bimestre1: { actividades: 60, parcial: 8, examen: 12 }, bimestre2: { actividades: 55, parcial: 7, examen: 15 }, bimestre3: { actividades: 62, parcial: 9, examen: 13 }, bimestre4: { actividades: 65, parcial: 8, examen: 16 } },
  { studentId: '5555666660101', courseId: 'C4', bimestre1: { actividades: 68, parcial: 9, examen: 18 }, bimestre2: { actividades: 70, parcial: 9, examen: 20 }, bimestre3: { actividades: 65, parcial: 8, examen: 17 }, bimestre4: { actividades: 67, parcial: 7, examen: 19 } },
];


export const mockNotifications: Notification[] = [
  { id: 'N1', title: 'Nuevas calificaciones publicadas', description: 'Las calificaciones del segundo bimestre de Matemáticas ya están disponibles.', date: 'hace 2 días', recipient: { type: 'course', id: 'C1'}, senderId: 'T1' },
  { id: 'N2', title: 'Conferencias de padres y maestros', description: 'Las inscripciones para las conferencias de padres y maestros ya están abiertas para el próximo mes.', date: 'hace 4 días', recipient: { type: 'all', id: 'all' }, senderId: 'D1' },
  { id: 'N3', title: 'Feriado escolar', description: 'Recordatorio: No hay clases este próximo viernes por feriado nacional.', date: 'hace 1 semana', recipient: { type: 'all', id: 'all' }, senderId: 'D1' },
];

export const mockConversations: Conversation[] = [
    {
        id: 'CONV1',
        participants: ['1111222220101', 'T1'], // Ana Martinez y Sr. Juan Perez
        messages: [
            { id: 'MSG1', senderId: '1111222220101', text: 'Hola Sr. Perez, tengo una pregunta sobre la tarea de matemáticas.', timestamp: 'hace 2 horas' },
            { id: 'MSG2', senderId: 'T1', text: 'Hola Ana, claro. ¿En qué te puedo ayudar?', timestamp: 'hace 1 hora' },
        ],
    },
    {
        id: 'CONV2',
        participants: ['1111222220101', 'D1'], // Ana Martinez y Director
        messages: [
            { id: 'MSG3', senderId: '1111222220101', text: 'Estimado Director, quería consultar sobre el próximo evento escolar.', timestamp: 'hace 1 día' },
        ],
    },
    {
        id: 'CONV3',
        participants: ['2222333330101', 'T1'], // Carlos Rodriguez y Sr. Juan Perez (asignado a 5to grado)
        messages: [
            { id: 'MSG4', senderId: '2222333330101', text: 'Sr. Perez, ¿podría revisar mi proyecto de ciencias?', timestamp: 'hace 3 horas' },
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

export const mockAttendance: DailyAttendance[] = [
    {
        courseId: 'C1',
        date: '2024-07-28',
        records: [
            { studentId: '1111222220101', status: 'presente' },
            { studentId: '2222333330101', status: 'ausente' },
            { studentId: '3333444440101', status: 'presente' },
        ]
    },
     {
        courseId: 'C1',
        date: '2024-07-27',
        records: [
            { studentId: '1111222220101', status: 'presente' },
            { studentId: '2222333330101', status: 'presente' },
            { studentId: '3333444440101', status: 'tardanza_justificada' },
        ]
    }
];

export const mockCalendarEvents: CalendarEvent[] = [
    { id: 'E1', title: 'Entrega de Calificaciones - Bimestre 2', date: new Date(2024, 7, 15), category: 'academico' },
    { id: 'E2', title: 'Reunión General de Padres', date: new Date(2024, 7, 20), category: 'reunion', description: 'Reunión para discutir el progreso del año escolar.' },
    { id: 'E3', title: 'Día del Deporte', date: new Date(2024, 8, 5), category: 'actividad' },
    { id: 'E4', title: 'Feriado - Día de la Independencia', date: new Date(2024, 8, 15), category: 'feriado' },
];



export const calculateBimesterScore = (bimester: BimesterGrade) => {
    if (!bimester) return 0;
    // Suma directa de las puntuaciones
    const score = bimester.actividades + bimester.parcial + bimester.examen;
    return Math.round(score);
}

export const getAverage = (grade: Omit<Grade, 'studentId' | 'courseId'>) => {
    const bimester1Score = calculateBimesterScore(grade.bimestre1);
    const bimester2Score = calculateBimesterScore(grade.bimestre2);
    const bimester3Score = calculateBimesterScore(grade.bimestre3);
    const bimester4Score = calculateBimesterScore(grade.bimestre4);
    
    const sum = bimester1Score + bimester2Score + bimester3Score + bimester4Score;
    return Math.round(sum / 4) || 0;
}
