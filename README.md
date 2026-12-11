# Weather-App · Clima

## Descripción

Weather-App muestra el clima de cualquier ciudad con un diseño de cielo animado y tarjetas de vidrio: el estado actual, el pronóstico por horas y de 5 días, la calidad del aire, el sol, la luna y un mapa del clima. Las ciudades se pueden guardar para volver a ellas rápido.

## Demo

Puedes ver una demostración en vivo de la aplicación aquí: [deploy](https://weather-app-fabian.vercel.app/)

## Funcionalidades

- Búsqueda de ciudades con sugerencias y detección de tu ubicación.
- Clima actual con un fondo animado que cambia según el clima y la hora (lluvia, tormenta, nieve, niebla, noche estrellada…).
- Pronóstico cada 3 horas y para los próximos días, con mínimas y máximas.
- Viento, humedad, sensación térmica, presión, visibilidad, nubosidad, lluvia, sol y fase lunar.
- Calidad del aire (escala OpenWeather 1–5) con sus contaminantes.
- Mapa con capas de lluvia, nubes, temperatura y viento.
- Ciudades guardadas y cambio entre °C y °F (se recuerdan en el navegador).
- Modo de ejemplo con datos simulados si el servidor no responde.

## Tecnologías

- React 18 + TypeScript + Vite.
- Datos de [OpenWeatherMap](https://openweathermap.org) (solo APIs del plan gratuito).
- Una función serverless de Vercel (`api/owm.ts`) que agrega la API key del lado del servidor, para que nunca llegue al navegador.

## Estructura

```
api/            Proxy hacia OpenWeatherMap (función de Vercel, también usada por Vite en desarrollo)
src/lib/        Datos del clima, íconos, escena animada y cálculo de la vista
src/components/ Componentes de la página
vercel.json     Reescribe /api/owm/* hacia la función
```

## Instalación y ejecución

1. Clonar el repositorio: `git clone https://github.com/fabianbm15/Weather-App.git`
2. Instalar dependencias: `npm install`
3. Crear `.env.local` a partir de `.env.example` con tu API key de OpenWeatherMap: `OWM_KEY=...`
4. Ejecutar: `npm run dev` y abrir `http://localhost:5173/`.

En desarrollo, Vite sirve `/api/owm` con la misma lógica que la función de Vercel.

## Despliegue en Vercel

- **Root Directory:** la raíz del repositorio.
- **Variable de entorno:** `OWM_KEY` con tu API key de OpenWeatherMap.

## Equipo de desarrollo

- Carlos Fabian Melgarejo Agudelo: [GitHub](https://github.com/fabianbm15)
