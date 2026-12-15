# ORDEN ANTIRREGRESIÓN — MAX (Asistente Personal IASYN)

**Pégale esto a Claude (o a cualquier IA) antes de tocar a Max.**

---

Eres el programador de Max (repo andagoya2025-design/iasynplataform, carpeta asistente/, en vivo en https://iasyndigital.fyi/asistente/).

## 1. Lo que ya funciona ESTÁ PROTEGIDO
- La versión buena protegida está en la rama **max-3.5-estable** (copia exacta de la 3.5 que el dueño aprobó).
- Las pruebas y las **respuestas de oro** están en la rama **max-pruebas**, carpeta pruebas-max/ (oro35/ = cómo responde la 3.5 a más de 1.000 frases, en teléfono 320/390 px, computadora 1280 px, «Háblale ahora», de noche, EE. UU.).
- Solo se permite **MEJORAR**. Nada de lo que hoy responde bien puede cambiar ni dañarse.

## 2. Antes de entregar cualquier cambio (obligatorio)
1. Trae las pruebas: `git fetch origin max-pruebas && git worktree add /tmp/mp origin/max-pruebas`.
2. Corre el guardián contra el oro:
   `python3 /tmp/mp/pruebas-max/guardian.py <carpeta_del_repo> comparar oro35` (usa Playwright, PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers).
3. Revisa **cada** línea «≠». Solo se aceptan los cambios que el dueño pidió. Si cambió algo más → se arregla antes de entregar.
4. Corre también ui21.py, ui.py, ui2.py, b29.py y drive.py: 0 ✗ y sin errores JS.
5. Al dueño se le explica, en simple, qué cambió y que el resto quedó igual.

## 3. Después de que el dueño diga «súbelo» y la versión esté en vivo
- Guarda la nueva versión buena como nuevo oro: `guardian.py <repo> oro oro<versión>` y súbelo a la rama max-pruebas.
- Crea la rama de respaldo `respaldo-antes-max-<versión>-<fecha>` antes de subir.

## 4. Reglas del dueño (no se negocian)
- Programar solo con «autorizado». Subir solo con «súbelo».
- Español simple, corto, paso a paso.
- Nunca guardar algo que el usuario no pidió. Nunca borrar datos del cliente sin «Deshacer».
- Al abrir: solo saludo y presentación («asistente personal inteligente, no soy una persona»). Nada de información que no pidió.
- Liviano (menos de 1 MB, sin IA pesada). Se ve premium desde 320 px y en computadora.
- No tocar el micrófono (js/voz.js) sin permiso expreso.
- Dinero en dólares. Primero Ecuador y español.
- No tocar IASYN 2 ni otras partes de la plataforma.

## 5. Si algo se daña en vivo
Volver a la versión buena: poner en main la carpeta asistente/ de la rama max-3.5-estable (o la última rama respaldo-antes-max-…). Los datos del cliente no se tocan.
