# JobHunter IA

Busca vacantes, explica qué tanto te quedan y prepara tu CV y tu carta. **No envía nada por ti:** tú verificas que la vacante sea real y tú la mandas.

**[Probar la demo](https://ivetteperezp.github.io/jobhunter-ia/)**

![Vacante con lo que cumples en verde y lo que te falta en rosa](capturas/vacante.png)

## El problema

Revisar bolsas de trabajo toma horas, y muchas vacantes piden más años, otro país u otra tecnología. Mi primera versión postulaba sola y tenía dos fallas graves: descartaba buenas vacantes y dejaba que la IA contestara por mí. La rehíce para que la máquina busque y prepare, y la persona decida.

## Qué construí

- **Puntaje que se explica:** tecnologías, nivel, lugar e inglés, de 0 a 100. Son reglas fijas, así que la misma vacante siempre recibe la misma calificación.
- **Vacante subrayada:** en verde lo que cumples y en rosa lo que te falta.
- **Fuentes permitidas:** usa las API públicas de Get on Board, Himalayas y Jobicy. No usa tu sesión ni raspa LinkedIn.
- **Verificación obligatoria:** no entrega CV ni carta hasta que confirmas que la vacante es real.
- **CV sin inventos:** cambia el orden según la vacante, pero no reescribe ningún dato.
- **IA con guardián:** una IA local puede mejorar la carta, y un filtro quita las cifras, tecnologías y contactos que no estén en tu perfil.
- **n8n:** un flujo busca cada mañana y arma el resumen.

![Carta y pasos después de verificar la vacante](capturas/documentos.png)

## Tecnologías

Python, Flask, SQLite, JavaScript, n8n y Ollama.

La demo usa vacantes y una candidata inventadas, calificadas por el mismo motor de Python. No manda datos a ningún servidor.

## Código

El sistema completo es privado. Si me estás evaluando para un puesto, puedo mostrártelo en una llamada: escríbeme desde [mi portafolio](https://ivetteperezp.github.io/).

El contenido de este repositorio usa la licencia [PolyForm Noncommercial 1.0.0](LICENSE). El sistema privado no está incluido en esa licencia.

© 2026 Ivette Pérez
