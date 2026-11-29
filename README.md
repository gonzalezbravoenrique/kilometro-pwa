# Kilómetro · Cuaderno de taller

PWA en español para llevar el mantenimiento de un coche. Cada persona empieza con un garaje vacío y registra su propio vehículo desde la pantalla de inicio. Funciona en móvil y ordenador, con HTML, CSS y JavaScript y sin dependencias de instalación.

## La app en imágenes

Estas capturas muestran un garaje de ejemplo. Las visitas, los kilómetros y los precios son ficticios. Al abrir tu propia copia, podrás configurar tu coche y registrar tu primera visita.

![Mi garaje con el kilometraje del coche, las últimas visitas y el gasto acumulado en el taller](docs/banners/garaje.webp)

![Historial de taller con cuatro visitas que coinciden con la búsqueda «aceite»](docs/banners/historial.webp)

![Próxima revisión de aceite a los 153.400 km o el 15 de abril de 2027, lo que ocurra antes](docs/banners/mantenimiento.webp)

![Presupuesto estimado de 150 a 250 euros con IVA para cambiar el aceite, su filtro y el líquido de frenos](docs/banners/presupuesto.webp)

## Empezar en tu ordenador

1. Descarga el código con **Code → Download ZIP** y descomprime la carpeta.
2. Abre una terminal en la carpeta que contiene `index.html`.
3. Con Python 3 instalado, ejecuta `python3 -m http.server 8000 --bind 127.0.0.1`. En Windows puedes usar `py -m http.server 8000 --bind 127.0.0.1`.
4. Abre **http://localhost:8000**. Usa esta misma dirección en futuras visitas para recuperar tus datos.

## Usarla con tu coche

- **Mi garaje.** Pulsa **Configurar mi coche**, escribe el nombre o modelo y la lectura actual del cuentakilómetros. Puedes añadir una foto y cambiarla después.
- **Historial.** Registra la fecha, el kilometraje, el importe y los trabajos de cada visita. Pulsa una visita para corregirla.
- **Mantenimiento.** Añade las pautas de tu manual o taller. El plazo se cuenta desde la última visita que incluya ese trabajo. Si configuras tiempo y distancia, se avisa al alcanzar el primero. Actualiza los kilómetros desde **Mi garaje**.
- **Presupuesto.** Introduce precios con IVA para cada trabajo y selecciona los que quieres sumar. Los trabajos sin precio quedan señalados.
- **PDF.** En **Historial**, pulsa **Guardar historial en PDF** y elige guardar como PDF en el cuadro de impresión. La hoja contiene año, trabajos e importes. Si tu navegador añade la URL o la fecha de impresión, desmarca «Encabezados y pies de página» antes de compartir.

## Publicarla con GitHub Pages

Haz un **Fork** en tu cuenta o sube estos archivos a un repositorio propio, con `index.html` en la raíz. En **Settings → Pages**, selecciona **Deploy from a branch**, la rama de tu copia y la carpeta **/(root)**. Abre la dirección HTTPS que indique GitHub cuando termine la publicación.

Para instalarla en iPhone, abre esa dirección en Safari y selecciona **Compartir → Añadir a la pantalla de inicio**. En Android u ordenador, usa la opción de instalar del navegador. La primera apertura requiere conexión para preparar los archivos de uso sin conexión.

## Dónde se guarda el historial

Las visitas, la foto, los precios y las lecturas se guardan en el navegador, en este dispositivo y en la dirección de esta copia. Compartir la dirección de instalación permite que cada persona empiece su propio garaje. Quienes compartan el mismo perfil de navegador y la misma dirección verán los mismos registros. Borrar los datos de la web elimina el historial local.

## Modificar la aplicación

`index.html` y `style.css` definen la interfaz. `app.js` gestiona formularios e historial. `model.js` contiene los trabajos disponibles y los cálculos de plazos y presupuestos. Si publicas cambios en los archivos de la PWA, incrementa la versión de caché en `sw.js` y actualiza su lista de recursos cuando añadas o retires archivos.

Licencia MIT. Consulta [LICENSE](LICENSE).
