# Analizador EDO (Web)

Este proyecto es una suite de herramientas analíticas para temperamentos microtonales, centrándose principalmente en Divisiones Iguales de la Octava (EDO). Permite visualizar e investigar estructuras armónicas complejas como MOS (Moments of Symmetry), matrices de Partch, diagramas de telaraña CPS (D'Alessandro) y el círculo de quintas Pitagórico / Mesotónico.

El proyecto está construido con TypeScript y Vite, lo que permite un desarrollo ultrarrápido y un despliegue optimizado. 

---

## 🚀 Instrucciones para abrir el proyecto en tu computadora

El proyecto es una aplicación web moderna. Para que funcione correctamente en tu navegador con todas sus funciones habilitadas (como módulos y recarga rápida), **no basta con hacer doble clic en el archivo HTML**. Es necesario levantar un servidor local.

### Prerrequisito (Para cualquier sistema operativo)
Asegúrate de tener instalado **Node.js** en tu computadora. Puedes descargarlo de [nodejs.org](https://nodejs.org/).

### Opción 1: Instrucciones para Mac y Linux
1. Abre la aplicación **Terminal**.
2. Navega a la carpeta de este proyecto escribiendo `cd` seguido de la ruta donde descargaste el repositorio (o arrastra la carpeta del proyecto hacia la terminal).
3. Presiona Enter.
4. *(Solo la primera vez que abras el proyecto)* Escribe **npm install** y presiona Enter para instalar las dependencias.
5. Para iniciar el proyecto, escribe **npm run dev** y presiona Enter.
6. En la terminal aparecerá una dirección, generalmente `http://localhost:5173`. Haz clic en ella (o cópiala y pégala en tu navegador como Chrome o Safari) para usar la aplicación.
7. Cuando termines de usarla, puedes detener el servidor en la terminal presionando `Control + C`.

### Opción 2: Instrucciones para Windows
1. Abre la aplicación **Símbolo del sistema (Command Prompt)** o **PowerShell**.
2. Navega a la carpeta del proyecto escribiendo `cd` seguido de la ruta donde guardaste el proyecto. Si tienes la carpeta a la vista, puedes escribir `cd ` y arrastrar la carpeta hacia la ventana.
3. *(Solo la primera vez que abras el proyecto)* Escribe **npm install** y presiona Enter para instalar las dependencias.
4. Para iniciar el proyecto, escribe **npm run dev** y presiona Enter.
5. Te aparecerá una URL como `http://localhost:5173`. Cópiate esa dirección y pegala en tu navegador de preferencia (Chrome, Edge, Firefox).
6. Para apagar el servidor, regresá a la consola de comandos y presioná `Control + C`.

---

*Nota: Esta aplicación web está optimizada actualmente para el uso en escritorio (computadoras portátiles y de escritorio). Más adelante se incluirán optimizaciones para tablets (iPad / Android).*

---

## Integración en vivo con `midiControl` (D'Alessandro CPS)

El módulo `dalessandro.html` (**D'Alessandro CPS > CPS Subsets**) se conecta opcionalmente al WebSocket de [`midiControl`](https://github.com/Totopo27/midiOSCControl) para reflejar en vivo presets e iluminación recibidos desde Max/Ableton/hardware:

- **Estrategia B (`program_change`):** `CC 0` (Bancos `0..49`) + `Program Change` (`0..N-1`) sincronizan estructura, tipo, conjunto (`#1..#N`), grados reales (`0..41`) y el lattice SVG activo en los **757 presets**.
- **Estrategia C (Canal de control):** notas en **Canal 16** (`0..41`) y `CC 123` (`All Notes Off`) iluminan o apagan grados directamente en tarjetas y lattice sin perder la vista actual.
- **Indicador y modo offline:** `#midi-ws-status` muestra `MIDI Bridge: Offline` cuando `midiControl` no está activo y reintenta automáticamente sin afectar el uso estático.

### Parámetros opcionales por URL (sin valores fijos obligatorios)

Por defecto usa el mismo host de la página, puerto WS `8081`, canal de control `16` y reconexión cada `5000 ms`. Se puede personalizar cualquier parámetro en la query string:

```text
/dalessandro.html?wsHost=127.0.0.1&wsPort=8081&controlChannel=16&wsReconnectMs=5000&wsToken=mi-token
```

### Verificación y build

```bash
./node_modules/.bin/vitest run tests/
npm run build
```
