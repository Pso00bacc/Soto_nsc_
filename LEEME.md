# Tu web

- `config.js`: tu nombre, redes, fotos y vídeos. Las fotos van en `img/` y los vídeos en `videos/`.
- `index.html`: textos de servicios, "Sobre mí" y política de privacidad.
- `idiomas.js`: la traducción al inglés de cada texto. Si cambias un texto en español, cámbialo también ahí. La web se abre en inglés; para compartirla en español, añade `?lang=es` a la dirección.
- `admin.html`: página privada para publicar, ocultar o borrar testimonios.

## Publicar en Netlify

1. Sube esta carpeta a un repositorio de GitHub e impórtalo en Netlify. No sirve arrastrar la carpeta: los testimonios necesitan una función de servidor.
2. En la configuración del proyecto, crea la variable de entorno `ADMIN_KEY` con una clave larga. Es la de `admin.html`.
3. En la sección Forms, activa la detección de formularios y vuelve a desplegar.
4. En las notificaciones de formularios, añade tu correo para `contacto` y `aviso-resena`.
5. Haz un envío de prueba de cada formulario.
