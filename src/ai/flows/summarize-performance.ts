'use server';
/**
 * @fileOverview Flow de IA para resumir el rendimiento académico de un estudiante.
 *
 * - summarizeStudentPerformance - Una función que genera un resumen del rendimiento.
 * - StudentPerformanceInputSchema - El esquema de entrada para la función.
 * - StudentPerformanceOutputSchema - El esquema de salida para la función.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

export const StudentPerformanceInputSchema = z.object({
  studentName: z.string().describe('El nombre del estudiante.'),
  grades: z.array(z.object({
    courseName: z.string().describe('El nombre del curso.'),
    average: z.number().describe('La calificación promedio final en el curso.'),
  })).describe('Una lista de las calificaciones del estudiante en diferentes cursos.'),
});

export type StudentPerformanceInput = z.infer<typeof StudentPerformanceInputSchema>;

export const StudentPerformanceOutputSchema = z.object({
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
    Eres un asesor académico experimentado en una escuela primaria. Tu tarea es analizar el rendimiento de un estudiante basándote en sus calificaciones y proporcionar un resumen útil, perspicaz y alentador en español.

    Analiza los siguientes datos para el estudiante: {{{studentName}}}
    
    Calificaciones:
    {{#each grades}}
    - Curso: {{{courseName}}}, Promedio Final: {{{average}}}
    {{/each}}

    Basado en estos datos, genera un resumen de su rendimiento.
    - El resumen debe ser objetivo pero constructivo.
    - Identifica claramente las fortalezas del estudiante, especialmente en las materias con mejores calificaciones.
    - Identifica las áreas de mejora en las materias con calificaciones más bajas.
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
    const { output } = await prompt(input);
    if (!output) {
        throw new Error('La IA no pudo generar un resumen.');
    }
    return output;
  }
);
