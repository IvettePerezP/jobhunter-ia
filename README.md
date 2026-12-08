# JobHunter IA

Una bolsa de trabajo personal: busca vacantes sola, explica qué tanto te quedan y prepara tu CV y tu carta. **No envía nada por ti:** tú revisas los documentos y tú la mandas.

**[Abrir la bolsa en vivo](https://ivetteperezp.github.io/jobhunter-ia/)**

![Vacantes junior reales con su puntaje](capturas/vacante.png)

## El problema

Revisar bolsas de trabajo toma horas, y muchas vacantes piden más años, otro país u otra tecnología. Mi primera versión postulaba sola y tenía dos fallas graves: descartaba buenas vacantes y dejaba que la IA contestara por mí. La rehíce para que la máquina busque y prepare, y la persona decida.

## Qué construí

- **Búsqueda automática:** al abrir la página consulta vacantes reales, y repite cada hora mientras siga abierta.
- **Busca según tu CV:** subes tu CV en PDF o Word y la página detecta tus tecnologías, tus años de experiencia y tu inglés. Puedes corregirlo, y todo se califica de nuevo. El archivo se lee en tu navegador y no se guarda.
- **Puntaje que se explica:** tecnologías, nivel, lugar e inglés, de 0 a 100. Son reglas fijas, así que la misma vacante siempre recibe la misma calificación.
- **Vacante subrayada:** en verde lo que cumples y en rosa lo que te falta.
- **Fuentes permitidas:** usa las API públicas de [Get on Board](https://www.getonbrd.com), [Jobicy](https://jobicy.com), [Remote OK](https://remoteok.com) y los portales de 19 empresas, entre ellas Canonical, Dropbox, Sezzle, Wizeline, Twilio, Stripe, Clara y Nubank. Puedes agregar más. La versión de escritorio suma Himalayas.
- **LinkedIn, Glassdoor, Indeed, OCC y Computrabajo:** se abren con tu búsqueda lista. No permiten extraer sus vacantes, así que pegas la que te guste y recibe su puntaje.
- **CV sin inventos:** cambia el orden según la vacante, pero no reescribe ningún dato.
- **IA con guardián:** una IA local puede mejorar la carta, y un filtro quita las cifras, tecnologías y contactos que no estén en tu perfil.
- **n8n:** un flujo busca cada mañana y arma el resumen.

![Carta y pasos para enviar la vacante](capturas/documentos.png)

## Tecnologías

Python, Flask, SQLite, JavaScript, n8n y Ollama.

La bolsa en vivo corre en tu navegador: tu CV no sale de ahí, y las bolsas solo reciben las palabras que buscas. Lee los PDF con [pdf.js](https://mozilla.github.io/pdf.js/) (Apache 2.0). El CV y la carta se pueden ver en «Ejemplos con CV y carta», con una candidata inventada.

## Código

El sistema completo es privado. Si me estás evaluando para un puesto, puedo mostrártelo en una llamada: escríbeme desde [mi portafolio](https://ivetteperezp.github.io/).

El contenido de este repositorio usa la licencia [PolyForm Noncommercial 1.0.0](LICENSE). El sistema privado no está incluido en esa licencia.

© 2026 Ivette Pérez
