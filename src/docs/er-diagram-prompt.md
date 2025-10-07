
# Prompt para Generar un Diagrama E-R del Sistema Escolar

## Descripción General

Crea un Diagrama de Entidad-Relación (E-R) para un sistema de gestión escolar. El diagrama debe incluir las entidades, sus atributos y las relaciones entre ellas, con la cardinalidad correcta. A continuación se detallan las entidades y sus interacciones.

---

## Entidades y Atributos

1.  **Usuario (User)**
    *   `id` (PK): Identificador único (Ej: 'U1', 'S1', 'T1', 'D1').
    *   `nombre`: Nombre completo del usuario.
    *   `email`: Correo electrónico único.
    *   `password`: Contraseña (representar como un atributo).
    *   `rol`: Rol del usuario ('admin', 'director', 'profesor', 'estudiante').
    *   `estado`: Estado de la cuenta ('activo', 'inactivo').

2.  **Estudiante (Student)**
    *   *Es un tipo de Usuario (hereda de User).*
    *   `id` (PK, FK a User): Identificador único del estudiante.
    *   `grado_actual`: El grado que cursa actualmente (Ej: "Primer Grado").
    *   `nombre_encargado`: Nombre del padre o encargado.
    *   `cui`: Código Único de Identificación.
    *   `año_inscripcion`: Año en que el estudiante fue inscrito.

3.  **Profesor (Teacher)**
    *   *Es un tipo de Usuario (hereda de User).*
    *   `id` (PK, FK a User): Identificador único del profesor.

4.  **Curso (Course)**
    *   `id` (PK): Identificador único del curso (Ej: 'C1').
    *   `nombre`: Nombre del curso (Ej: "Matemáticas").

5.  **Grado (Grade)**
    *   `nombre` (PK): Nombre único del grado (Ej: "Primer Grado").

6.  **Calificación (Grades)**
    *   `estudiante_id` (PK, FK a Student): ID del estudiante.
    *   `curso_id` (PK, FK a Course): ID del curso.
    *   `bimestre1`, `bimestre2`, `bimestre3`, `bimestre4`: Calificaciones para cada período, que incluyen notas de actividades, parcial y examen.

7.  **Asistencia (Attendance)**
    *   `id` (PK): Identificador único del registro de asistencia.
    *   `curso_id` (FK a Course): ID del curso.
    *   `fecha`: Fecha en que se tomó la asistencia.
    *   `estudiante_id` (FK a Student): ID del estudiante.
    *   `estado`: Estado de la asistencia ('presente', 'ausente', 'tardanza_justificada', etc.).

8.  **Conversación (Conversation)**
    *   `id` (PK): Identificador único de la conversación.

9.  **Mensaje (Message)**
    *   `id` (PK): Identificador único del mensaje.
    *   `conversacion_id` (FK a Conversation): ID de la conversación a la que pertenece.
    *   `emisor_id` (FK a User): ID del usuario que envió el mensaje.
    *   `texto`: Contenido del mensaje.
    *   `timestamp`: Fecha y hora del envío.

10. **Notificación (Notification)**
    *   `id` (PK): Identificador único de la notificación.
    *   `titulo`: Título de la notificación.
    *   `descripcion`: Cuerpo del mensaje.
    *   `fecha`: Fecha de envío.
    *   `emisor_id` (FK a User): ID del usuario que envió la notificación.

11. **Evento de Calendario (CalendarEvent)**
    *   `id` (PK): Identificador único del evento.
    *   `titulo`: Título del evento.
    *   `fecha`: Fecha del evento.
    *   `descripcion`: Detalles adicionales.
    *   `categoria`: Tipo de evento ('reunion', 'academico', 'feriado', etc.).
    *   `creador_id` (FK a User): ID del usuario (profesor o director) que creó el evento.

---

## Relaciones y Cardinalidad

1.  **Usuario y sus roles (Estudiante, Profesor)**: `Usuario` es una superclase. `Estudiante` y `Profesor` son subclases. La relación es **uno a uno (1:1)** y de herencia.

2.  **Profesor y Grado**: Un `Profesor` puede ser asignado para impartir **uno o varios (1:N)** `Grados`. Un `Grado` es impartido por **un solo (1:1)** `Profesor`.
    *   *Relación de Asignación.*

3.  **Grado y Curso**: Un `Grado` tiene asignados **uno o varios (1:N)** `Cursos`. Un `Curso` puede ser impartido en **varios (1:N)** `Grados`.
    *   *Relación muchos a muchos (N:M) a través de una tabla de asignación.*

4.  **Estudiante y Calificación**: Un `Estudiante` tiene **varias (1:N)** `Calificaciones` (una por cada curso). Una `Calificación` pertenece a **un solo (1:1)** `Estudiante`.

5.  **Curso y Calificación**: Un `Curso` tiene **varias (1:N)** `Calificaciones` asociadas. Una `Calificación` está asociada a **un solo (1:1)** `Curso`.

6.  **Estudiante y Asistencia**: Un `Estudiante` tiene **muchos (1:N)** registros de `Asistencia`. Un registro de `Asistencia` pertenece a **un solo (1:1)** `Estudiante` en una fecha y curso específicos.

7.  **Conversación y Usuario**: Una `Conversación` involucra a **dos (1:2)** `Usuarios`. Un `Usuario` puede participar en **muchas (1:N)** `Conversaciones`.
    *   *Relación muchos a muchos (N:M) a través de una tabla de participantes (`participantes_conversacion`).*

8.  **Conversación y Mensaje**: Una `Conversación` contiene **muchos (1:N)** `Mensajes`. Un `Mensaje` pertenece a **una sola (1:1)** `Conversación`.

9.  **Notificación y Usuario**: Una `Notificación` es enviada por **un (1:1)** `Usuario` (emisor) y puede ser recibida por **muchos (1:N)** `Usuarios` (dependiendo del tipo de destinatario: 'todos', 'curso', 'profesor').

10. **Evento de Calendario y Usuario**: Un `Evento` es creado por **un (1:1)** `Usuario`. Un `Usuario` (director o profesor) puede crear **muchos (1:N)** `Eventos`.

## Instrucción Final

Genera el diagrama E-R que represente visualmente todas estas entidades, sus atributos (marcando las claves primarias y foráneas) y las relaciones con su cardinalidad. Utiliza la notación de "patas de gallo" (Crow's Foot) si es posible.
