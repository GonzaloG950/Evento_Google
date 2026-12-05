# Google Developer Groups · Mi experiencia

Página hecha con React + Vite sobre el evento de Google Developer Groups.

## Cómo ejecutarla
1. Instala Node.js (versión 18 o superior).
2. En esta carpeta ejecuta:
   npm install
   npm run dev
3. Abre la dirección que aparece en la terminal (normalmente http://localhost:5173).

## Cómo agregar fotos y video (sin tocar el código)
Solo copia los archivos en la carpeta de cada sección. Aparecen solos en el carrusel,
ordenados por nombre (foto1.jpg, foto2.jpg, ...):

  src/assets/imagenes/intro/        -> bienvenida
  src/assets/imagenes/taller/       -> taller Granja de agentes
  src/assets/imagenes/nube/         -> conferencia De tu agente en la laptop a la nube
  src/assets/imagenes/interfaces/   -> conferencia Interfaces que entienden lo que queremos hacer
  src/assets/imagenes/juez/         -> conferencia El juez también se equivoca
  src/assets/videos/taller/         -> video de Nikol Vannesa (.mp4 o .webm)

Formatos: .jpg .jpeg .png .webp (fotos) y .mp4 .webm .mov (videos). Fotos y videos pueden ir mezclados
en la misma carpeta: los videos aparecen al final del carrusel de la sección.
Si el servidor está corriendo, la página se actualiza sola.

## Publicar
npm run build  -> genera la carpeta dist/ lista para subir a Vercel, Netlify, etc.
