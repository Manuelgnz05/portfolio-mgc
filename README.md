# MGC · Manuel González Caballero

[Portfolio en GitHub Pages](https://manuelgnz05.github.io/portfolio-mgc/) · [Currículum en español](https://raw.githubusercontent.com/Manuelgnz05/Manuelgnz05/main/CV-ES.pdf)

Portfolio personal desarrollado con Astro 7, TypeScript y CSS. La página reúne proyectos, experiencia, tecnologías, formación, idiomas y contacto. El tema inicial sigue las preferencias del sistema y la elección manual se guarda en el navegador.

[English version](https://manuelgnz05.github.io/portfolio-mgc/en/) · [English CV](https://raw.githubusercontent.com/Manuelgnz05/Manuelgnz05/main/CV-EN.pdf)

## Desarrollo local

Usa Node.js 22.23.4 o superior y npm.

~~~sh
npm ci
npx astro dev --background
npx astro dev status
npx astro dev logs
npx astro dev stop
npm run build
npm run preview
~~~

## Estructura

- `src/pages/index.astro` define el orden de las secciones.
- `src/layouts/Layout.astro` contiene los metadatos, la paleta MGC, la tipografía y los estilos compartidos.
- `src/components/` agrupa los componentes de cada sección y sus elementos individuales.
- `src/data/` contiene los seis archivos JSON. La sección de certificaciones se oculta cuando su lista está vacía.
- `public/` contiene el monograma, la fotografía y los recursos estáticos.

## Proyectos

La web muestra PalCole, Portfolio MGC y el TFG de APIs por suscripción en fase de diseño. Las fichas de PalCole y MGC se mantienen en `src/data/proyectos.json`. El TFG tiene un bloque propio en `src/components/Proyectos.astro` con su arquitectura propuesta y un enlace a la documentación. Las pruebas comprueban los tres títulos y los enlaces permitidos en ambos idiomas antes de publicar.

La ruta `/en/` comparte la página y los componentes de la versión española. Playwright genera las capturas del portfolio en Chrome durante el despliegue. Los iconos de tecnologías provienen de [Devicon](https://github.com/devicons/devicon) y se incluyen con su licencia MIT en `src/components/icons.ts`.

## Despliegue

GitHub Actions publica en cada push a `main`, al ejecutar el flujo manualmente y con una ejecución diaria programada a las 04:27 UTC. La ruta base es `/portfolio-mgc`. En cada compilación, `media.mjs` obtiene los dos CV públicos y comprueba su formato antes de generar la web. Descarga y vista previa comparten la misma copia. Si los PDF fallan, se conserva la publicación anterior.

`sync.mjs` consulta únicamente los últimos cambios públicos de PalCole (Astro, React y backend), Portfolio MGC y la documentación del TFG. Genera las fechas y enlaces a los commits en un archivo temporal. Si una consulta falla, la ficha conserva su contenido editorial y omite la fecha. Las fases del TFG se revisan manualmente para evitar confundir un cambio de documentación con una función terminada.

Ctrl + K o ⌘ + K abre la búsqueda. El selector de idioma conserva la posición y los apartados desplegados. La galería admite ampliación y pantalla completa.

El formulario usa FormSubmit por defecto. El propietario debe confirmar el primer correo de activación. También se ofrece un enlace de correo con el texto del formulario. Las pruebas interceptan las solicitudes sin enviar mensajes.

## Experiencia bilingüe

Ambas rutas comparten los componentes Astro. Pair.astro reserva el espacio de la traducción más larga y muestra solo el idioma activo.

## Contacto y privacidad

Sin configuración adicional, el formulario valida los campos y prepara un borrador en el cliente de correo. El visitante revisa el contenido antes de enviarlo. La web no registra visitas por defecto.

En las variables de GitHub Actions se pueden configurar dos valores públicos opcionales. PUBLIC_CONTACT_URL admite la URL de un formulario de Formspree ya activado. El campo _gotcha funciona como trampa para bots. PUBLIC_GOATCOUNTER_SITE admite el identificador de un sitio de GoatCounter. Para estadísticas privadas configura el panel de GoatCounter con acceso restringido. Se cuentan páginas y clics de descarga de CV por idioma, sin enviar los campos del formulario. No se carga el contador cuando el navegador indica Do Not Track o Global Privacy Control. No guardes secretos en variables PUBLIC_.

## Pruebas y publicación

El flujo instala dependencias, compila Astro y ejecuta tests/portfolio.mjs en Chrome. Compara los dos idiomas a seis anchos, genera capturas, valida la navegación, el visor y la selección de proyectos y ejecuta Lighthouse en ambas portadas. Los informes quedan disponibles en el artefacto portfolio-reports durante 14 días. El despliegue requiere que el trabajo de compilación termine correctamente.

El sitemap está en /portfolio-mgc/sitemap.xml. El robots.txt de este proyecto se publica bajo /portfolio-mgc/. Para que sea la política de rastreo del host tendría que servirse en la raíz del dominio.

## Casos de estudio

Cada idioma incluye páginas de PalCole, Portfolio MGC y el TFG en `projects/{palcole,portfolio,tfg}/`. El TFG está en diseño. La página permite explorar los siete servicios, sus almacenes independientes y la secuencia de una petición.

La ficha de PalCole incluye ocho capturas estáticas (cuatro de escritorio y cuatro de móvil) de las aplicaciones originales en `public/palcole/`. Se tomaron con datos de prueba y con el modo de desarrollo del panel de administración. La galería admite teclado y gestos táctiles. Las imágenes de producto se generaron con IA. Al renovarlas, conserva los nombres de archivo y comprueba que las imágenes no contengan datos personales.

Ejecuta `npm run dev -- --background` o `npm run build` con conexión a Internet. El paso previo genera fotos adaptadas y portadas sociales con Sharp y descarga los dos CV públicos del perfil. GitHub Actions añade las capturas y las métricas de Lighthouse. La versión para imprimir se genera desde la portada en el idioma seleccionado. Las pruebas verifican que cabe en un A4, comprueban los tres escenarios de consumo del TFG y validan el enlace para compartir cada proyecto. Las pruebas bloquean el despliegue ante enlaces internos rotos y avisan de respuestas externas que requieren revisión.

## Perfil para selección y navegación

Las rutas `recruiter/` y `en/recruiter/` presentan la experiencia, los tres proyectos, la formación, los idiomas, el correo y el CV. En la portada, «Logros técnicos» enlaza al código y la documentación públicos. Las tecnologías se enlazan únicamente cuando hay un ejemplo de uso identificado. La vista orientativa de LinkedIn usa la imagen Open Graph de la página.

La primera entrada a la raíz sin parámetros ni fragmento usa inglés si el navegador lo tiene como idioma principal. El resto de los idiomas abre español. El selector guarda la elección manual en `mgc-lang`. Las rutas de proyecto y los enlaces directos a secciones respetan su idioma. El cambio de tema respeta la preferencia de movimiento reducido. Las flechas, Inicio y Fin permiten recorrer los componentes de arquitectura.

Tras la primera visita, el service worker devuelve una página de recuperación en el idioma de la ruta cuando falla la red durante una navegación. No guarda mensajes, documentos ni el historial de páginas.

## Dominio opcional

Sin la variable `MGC_SITE_URL`, se utiliza GitHub Pages en `/portfolio-mgc/`. Para migrar a un dominio propio, configura primero la propiedad y los DNS en Pages. Define después esa variable de Actions con el origen HTTPS del sitio sin subrutas y ejecuta el flujo. La compilación adapta la ruta base, el sitemap y robots.txt. La variable por sí sola no registra el dominio ni cambia los DNS.
