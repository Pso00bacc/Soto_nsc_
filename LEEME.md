# Tu web

- `config.js`: tu nombre, redes, fotos y vídeos. Las fotos van en `img/` y los vídeos en `videos/`.
- `index.html`: textos de servicios, "Sobre mí" y política de privacidad.
- `idiomas.js`: la traducción al inglés de cada texto. Si cambias un texto en español, cámbialo también ahí. La web se abre en inglés; para compartirla en español, añade `?lang=es` a la dirección.
- `admin.html`: página privada para publicar, ocultar o borrar testimonios.

- `panel.html`: página privada para crear clientes, montar sus rutinas por semanas (de 2 a 4 entrenos cada una) y editar los ejercicios. Usa la misma clave que `admin.html`.
- `clientes.html`: donde entra cada cliente con su código. El código solo se ve al crearlo; si se pierde, se genera otro desde el panel.
- `ejercicios/`: la animación 3D de cada ejercicio (vídeo y primera imagen).
- `ejercicios.js`: ejercicios de partida. Se cambian desde el panel, no hace falta tocar el archivo.
- Las rutinas se guardan en Netlify, no en este repositorio. No escribas datos de salud en las notas.

## Publicación en Netlify

Dirección: https://soto-nsc.netlify.app. Cada cambio en la rama `main` se publica solo.

- Testimonios: se aprueban en `/admin.html` con la clave guardada en la variable `ADMIN_KEY`.
- Formularios: necesitan "Form detection" activado. Los avisos por correo se configuran para `contacto` y `aviso-resena`.
- Un cambio en las variables o en la detección de formularios solo se aplica al volver a publicar.
- No uses "Delete forms" en Netlify: elimina el formulario entero y la web deja de poder enviar mensajes (error 404) hasta que se vuelve a publicar. Para borrar un mensaje, usa sus tres puntos.
- Seguridad: las cabeceras del navegador están en `netlify.toml`. Los scripts van siempre en archivos propios, porque los incrustados en el HTML se bloquean. El servidor admite 5 testimonios cada 10 minutos y 10 claves o códigos incorrectos cada 15 minutos por visitante.
- Cambiar la clave: edita `ADMIN_KEY` en Netlify (Manage, Keys and secrets) y vuelve a publicar la web. Hasta entonces vale la anterior.
