// EDITA SOLO ESTE ARCHIVO para poner tus datos, fotos y vídeos.
window.CONFIG = {
  nombre: "Pablo Soto",
  borrador: false,         // true muestra una franja superior de aviso
  instagram: "https://www.instagram.com/soto_nsc_/",           // "https://www.instagram.com/tu_usuario"
  whatsapp: "",            // con prefijo y sin espacios: "34600000000"

  // Guarda cada foto en la carpeta img/ y escribe aquí su ruta.
  fotos: {
    portada: "img/portada.jpg",
    retrato: "img/perfil.jpg",
    online: "img/fuerza.jpg",
    presencial: "img/presencial.jpg",
    testimonios: "img/testimonios.jpg",
    contacto: "img/descanso.jpg",
    nutricion1: "img/carne.jpg",
    nutricion2: "img/huevo.jpg",
    nutricion3: "img/esparragos.jpg"
  },

  // titulo_en y texto_en: la versión en inglés de cada texto.
  // La sección de vídeos está oculta mientras todos los "archivo" estén vacíos.
  // archivo: "videos/sentadilla.mp4" o un enlace de YouTube. imagen: miniatura opcional.
  videos: [
    { titulo: "Vídeo 1", titulo_en: "Video 1", texto: "Sesión con un cliente", texto_en: "Session with a client", archivo: "", imagen: "" },
    { titulo: "Vídeo 2", titulo_en: "Video 2", texto: "Corrección de técnica", texto_en: "Technique correction", archivo: "", imagen: "" },
    { titulo: "Vídeo 3", titulo_en: "Video 3", texto: "Trabajo de fuerza", texto_en: "Strength work", archivo: "", imagen: "" },
    { titulo: "Vídeo 4", titulo_en: "Video 4", texto: "Un día de entrenamiento", texto_en: "A day of training", archivo: "", imagen: "" }
  ]
};
