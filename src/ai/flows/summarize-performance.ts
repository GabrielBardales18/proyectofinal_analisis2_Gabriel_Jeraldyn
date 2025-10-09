'use server';
/**
 * @fileOverview Flow de IA para resumir el rendimiento académico de un estudiante.
 *
 * - summarizeStudentPerformance - Una función que genera un resumen del rendimiento.
 * - StudentPerformanceInput - El tipo de entrada para la función.
 * - StudentPerformanceOutput - El tipo de salida para la función.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const bimesterSchema = z.object({
  actividades: z.number().describe('Puntos obtenidos en actividades (sobre 70).'),
  parcial: z.number().describe('Puntos obtenidos en el examen parcial (sobre 10).'),
  examen: z.number().describe('Puntos obtenidos en el examen final del bimestre (sobre 20).'),
});

const StudentPerformanceInputSchema = z.object({
  studentName: z.string().describe('El nombre del estudiante.'),
  grades: z.array(z.object({
    courseName: z.string().describe('El nombre del curso.'),
    bimestre1: bimesterSchema,
    bimestre2: bimesterSchema,
    bimestre3: bimesterSchema,
    bimestre4: bimesterSchema,
  })).describe('Una lista de las calificaciones detalladas del estudiante en diferentes cursos y bimestres.'),
});

export type StudentPerformanceInput = z.infer<typeof StudentPerformanceInputSchema>;

const StudentPerformanceOutputSchema = z.object({
  summary: z.string().describe('Un resumen bien estructurado y perspicaz del rendimiento académico del estudiante, en español.'),
  strengths: z.array(z.string()).describe('Una lista de las fortalezas académicas del estudiante.'),
  areasForImprovement: z.array(z.string()).describe('Una lista de áreas donde el estudiante puede mejorar.'),
});

export type StudentPerformanceOutput = z.infer<typeof StudentPerformanceOutputSchema>;

export async function summarizeStudentPerformance(input: StudentPerformanceInput): Promise<StudentPerformanceOutput> {
  return summarizePerformanceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizePerformancePrompt',
  input: { schema: StudentPerformanceInputSchema },
  output: { schema: StudentPerformanceOutputSchema },
  prompt: `
    Eres un asesor académico experimentado en una escuela primaria. Tu tarea es analizar el rendimiento de un estudiante basándote en sus calificaciones detalladas por bimestre y proporcionar un resumen útil, perspicaz y alentador en español.

    Analiza los siguientes datos para el estudiante: {{{studentName}}}
    
    Calificaciones detalladas por curso y bimestre:
    {{#each grades}}
    - Curso: {{{courseName}}}
      - Bimestre 1: Actividades: {{bimestre1.actividades}}, Parcial: {{bimestre1.parcial}}, Examen: {{bimestre1.examen}} -> Total: {{bimestre1.total}}
      - Bimestre 2: Actividades: {{bimestre2.actividades}}, Parcial: {{bimestre2.parcial}}, Examen: {{bimestre2.examen}} -> Total: {{bimestre2.total}}
      - Bimestre 3: Actividades: {{bimestre3.actividades}}, Parcial: {{bimestre3.parcial}}, Examen: {{bimestre3.examen}} -> Total: {{bimestre3.total}}
      - Bimestre 4: Actividades: {{bimestre4.actividades}}, Parcial: {{bimestre4.parcial}}, Examen: {{bimestre4.examen}} -> Total: {{bimestre4.total}}
    {{/each}}

    Basado en estos datos detallados, genera un resumen de su rendimiento.
    - El resumen debe ser objetivo pero constructivo, analizando la consistencia o variaciones a lo largo de los bimestres.
    - Identifica claramente las fortalezas del estudiante, no solo en las materias con mejores promedios, sino también si muestra consistencia o mejora en ciertos tipos de evaluación (actividades, exámenes).
    - Identifica las áreas de mejora, señalando materias o bimestres específicos con bajo rendimiento.
    - El tono debe ser de apoyo, no punitivo.
    - La salida debe estar completamente en español.
  `,
});

const summarizePerformanceFlow = ai.defineFlow(
  {
    name: 'summarizePerformanceFlow',
    inputSchema: StudentPerformanceInputSchema,
    outputSchema: StudentPerformanceOutputSchema,
  },
  async (input) => {
    // Pre-calculate totals for each bimester
    const processedGrades = input.grades.map(grade => {
        const calculateTotal = (b: z.infer<typeof bimesterSchema>) => b.actividades + b.parcial + b.examen;
        return {
            ...grade,
            bimestre1: { ...grade.bimestre1, total: calculateTotal(grade.bimestre1) },
            bimestre2: { ...grade.bimestre2, total: calculateTotal(grade.bimestre2) },
            bimestre3: { ...grade.bimestre3, total: calculateTotal(grade.bimestre3) },
            bimestre4: { ...grade.bimestre4, total: calculateTotal(grade.bimestre4) },
        };
    });

    const processedInput = { ...input, grades: processedGrades };

    const { output } = await prompt(processedInput);
    
    if (!output) {
        throw new Error('La IA no pudo generar un resumen.');
    }
    return output;
  }
);
