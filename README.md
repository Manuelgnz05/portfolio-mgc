**Español** · [English](README.en.md)

# Portfolio MGC

[![Manuel González Caballero · Java · Spring Boot · Angular · Sevilla](docs/images/mgc-social.jpg)](https://manuelgnz05.github.io/portfolio-mgc/?lang=es)

[![Última versión](https://img.shields.io/github/v/release/Manuelgnz05/portfolio-mgc?color=596c3c&label=release)](https://github.com/Manuelgnz05/portfolio-mgc/releases/latest)
[![Pruebas y despliegue](https://github.com/Manuelgnz05/portfolio-mgc/actions/workflows/astro.yml/badge.svg?branch=main)](https://github.com/Manuelgnz05/portfolio-mgc/actions/workflows/astro.yml)
![Astro](https://img.shields.io/badge/Astro-222820?logo=astro&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-222820?logo=typescript&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-596c3c)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-222820?logo=githubactions&logoColor=white)

**Busco mi primer empleo en desarrollo web.** Soy Manuel González Caballero, estudiante de 2.º de DAW en Sevilla. Durante un mes de prácticas en NTT DATA desarrollé lógica de negocio en Java y componentes en Angular. Me interesa diseñar y probar APIs con Spring Boot.

[**Ver portfolio**](https://manuelgnz05.github.io/portfolio-mgc/?lang=es) · [Modo reclutador](https://manuelgnz05.github.io/portfolio-mgc/recruiter/) · [CV en español](https://manuelgnz05.github.io/portfolio-mgc/CV-ES.pdf) · [Contacto](https://manuelgnz05.github.io/portfolio-mgc/#contacto) · [Historial de cambios](CHANGELOG.md)

## Escritorio y móvil

<table>
  <tr>
    <td width="77%" valign="top"><a href="docs/images/portfolio-es.webp"><img src="docs/images/portfolio-es.webp" width="100%" alt="Portada de escritorio en español"></a></td>
    <td width="23%" valign="top"><a href="docs/images/mobile-es.webp"><img src="docs/images/mobile-es.webp" width="100%" alt="Portada móvil en español"></a></td>
  </tr>
</table>

Capturas reales de Chrome con Playwright. Pulsa una imagen para verla a tamaño completo.

## Proyectos destacados

| Proyecto | Qué puedes explorar |
| --- | --- |
| [PalCole](https://manuelgnz05.github.io/portfolio-mgc/projects/palcole/#case-study) | Cómo resolvimos el caso de dos compradores que quieren reservar el mismo libro y qué comprueba la prueba con JUnit. |
| [Portfolio MGC](https://manuelgnz05.github.io/portfolio-mgc/projects/portfolio/) | Diseño bilingüe con Astro y TypeScript, pruebas visuales y publicación en GitHub Pages. |
| [TFG de APIs](https://manuelgnz05.github.io/portfolio-mgc/projects/tfg/) | En diseño. Siete servicios con datos independientes y tres recorridos para una petición. |

[Cómo trabajo](https://manuelgnz05.github.io/portfolio-mgc/#metodo) · [Logros técnicos](https://manuelgnz05.github.io/portfolio-mgc/#logros) · [Versión estable 1.0.0](https://github.com/Manuelgnz05/portfolio-mgc/releases/tag/v1.0.0)

## Desarrollo local

Usa Node.js 22.23.4 o superior y npm. El flujo de GitHub Actions utiliza Node.js 24.

~~~sh
npm ci
npm run dev
~~~

Para probar la compilación de producción desde otra terminal, ejecuta

~~~sh
npm run build
npm run preview
~~~

## Pruebas y mantenimiento

Las pull requests a `main` ejecutan la compilación, los controles de privacidad, Playwright, axe-core y Lighthouse. Solo se publica desde `main`. Dependabot revisa npm y GitHub Actions cada lunes y propone las actualizaciones mediante pull requests.

<details>
<summary><strong>Guía técnica y configuración</strong></summary>

La disponibilidad se configura en `src/data/perfil.json`. El paso posterior a la compilación ejecuta `tests/privacy.mjs` para revisar HTML, formatos públicos, metadatos de imágenes y copias autorizadas del CV. Instala Poppler para analizar el texto de los PDF en local. GitHub Actions exige esa comprobación. Revisa también cada captura y documento de forma manual.

## Estructura

- `src/pages/index.astro` define el orden de las secciones.
- `src/layouts/Layout.astro` contiene los metadatos, la paleta MGC, la tipografía y los estilos compartidos.
- `src/components/` agrupa los componentes de cada sección y sus elementos individuales.
- `src/data/perfil.json` centraliza identidad, contacto, formación, idiomas, tecnologías principales, experiencia y referencias de los PDF. `src/data/profile.mjs` prepara los textos compartidos de portada, metadatos y selección.
- `src/data/` contiene los archivos JSON. La sección de certificaciones se oculta cuando su lista está vacía.
- `public/` contiene el monograma, la fotografía y los recursos estáticos.

## Proyectos

La web muestra PalCole, Portfolio MGC y el TFG de APIs por suscripción en fase de diseño. Las fichas de PalCole y MGC se mantienen en `src/data/proyectos.json`. El TFG tiene un bloque propio en `src/components/Proyectos.astro` con su arquitectura propuesta y un enlace a la documentación. Las pruebas comprueban los tres títulos y los enlaces permitidos en ambos idiomas antes de publicar.

La ruta `/en/` comparte la página y los componentes de la versión española. Playwright genera las capturas del portfolio en Chrome durante el despliegue. Los iconos de tecnologías provienen de [Devicon](https://github.com/devicons/devicon) y se incluyen con su licencia MIT en `src/components/icons.ts`.

## Despliegue

GitHub Actions publica en cada push a `main`, al ejecutar el flujo manualmente y con una ejecución diaria programada a las 04:27 UTC. La ruta base es `/portfolio-mgc`. La descarga y la vista previa usan los PDF revisados de `cv/`. El despliegue no descarga currículums del perfil de GitHub. Para sustituir un CV, verifica el idioma, la duración de las prácticas y los datos de contacto. Actualiza el identificador correspondiente en `src/data/perfil.json` con `git hash-object cv/CV-ES.pdf` o `git hash-object cv/CV-EN.pdf`. Una discrepancia detiene la publicación.

`sync.mjs` consulta únicamente los últimos cambios públicos de PalCole (Astro, React y backend), Portfolio MGC y la documentación del TFG. Genera las fechas y enlaces a los commits en un archivo temporal. Si una consulta falla, la ficha conserva su contenido editorial y omite la fecha. Las fases del TFG se revisan manualmente para evitar confundir un cambio de documentación con una función terminada.

Ctrl + K o ⌘ + K abre la búsqueda. El selector de idioma enlaza a la sección activa de la portada. La galería admite ampliación y pantalla completa.

El formulario usa FormSubmit por defecto. El propietario debe confirmar el primer correo de activación. También se ofrece un enlace de correo con el texto del formulario. Las pruebas interceptan las solicitudes sin enviar mensajes.

## Experiencia bilingüe

Ambas rutas comparten los componentes Astro. Pair.astro reserva el espacio de la traducción más larga y muestra solo el idioma activo.

## Contacto y privacidad

El envío web utiliza FormSubmit por defecto. La alternativa de correo permite revisar el borrador en el cliente del visitante. La analítica está desactivada por defecto.

En las variables de GitHub Actions se pueden configurar dos valores públicos opcionales. PUBLIC_CONTACT_URL admite la URL de un formulario de Formspree ya activado. El campo _gotcha funciona como trampa para bots. PUBLIC_GOATCOUNTER_SITE admite el identificador de un sitio de GoatCounter. Para estadísticas privadas configura el panel de GoatCounter con acceso restringido. Se cuentan páginas y clics de descarga de CV por idioma, sin enviar los campos del formulario. No se carga el contador cuando el navegador indica Do Not Track o Global Privacy Control. No guardes secretos en variables PUBLIC_.

## Pruebas y publicación

El flujo instala dependencias, compila Astro y ejecuta tests/portfolio.mjs en Chrome. Compara los dos idiomas a seis anchos, genera capturas, valida la navegación, el visor y la selección de proyectos y ejecuta Lighthouse en todas las páginas HTML, incluida la 404. La publicación exige un mínimo de 85 en rendimiento y 95 en accesibilidad en cada ruta. El resumen de resultados se publica en GitHub Actions. El archivo metrics.json del sitio muestra los resultados de las dos portadas.

La auditoría con axe-core analiza las 11 páginas en claro y oscuro y verifica el ancho en móvil y escritorio. Los resultados incluyen capturas oscuras. Estas pruebas automáticas no sustituyen una revisión manual con lectores de pantalla.

Cada lunes a las 07:17 UTC, [Weekly external links](https://github.com/Manuelgnz05/portfolio-mgc/actions/workflows/links.yml) recorre las páginas del sitemap. Reintenta con GET si HEAD falla. Una respuesta 404 o 410 confirmada hace fallar esa revisión independiente. Los bloqueos de acceso, límites de peticiones y fallos temporales quedan marcados para revisión en el informe de 30 días.

El flujo de publicación conserva los informes de las pruebas. Los informes quedan disponibles en el artefacto portfolio-reports durante 14 días. El despliegue requiere que el trabajo de compilación termine correctamente.

El sitemap está en /portfolio-mgc/sitemap.xml. El robots.txt de este proyecto se publica bajo /portfolio-mgc/. Para que sea la política de rastreo del host tendría que servirse en la raíz del dominio.

## Casos de estudio

Cada idioma incluye páginas de PalCole, Portfolio MGC y el TFG en `projects/{palcole,portfolio,tfg}/`. El TFG está en diseño. La página permite explorar los siete servicios, sus almacenes independientes y la secuencia de una petición.

La ficha de PalCole incluye ocho capturas estáticas (cuatro de escritorio y cuatro de móvil) de las aplicaciones originales en `public/palcole/`. Se tomaron con datos de prueba y con el modo de desarrollo del panel de administración. La galería admite miniaturas, teclado y gestos táctiles. Las imágenes de producto se generaron con IA. Al renovarlas, conserva los nombres de archivo y comprueba que las imágenes no contengan datos personales.

Ejecuta `npm run dev -- --background` o `npm run build` con conexión a Internet. El paso previo genera fotos adaptadas y portadas sociales con Sharp y comprueba los dos CV locales. GitHub Actions añade las capturas y las métricas de Lighthouse. La versión para imprimir se genera desde la portada en el idioma seleccionado. Las pruebas verifican que cabe en un A4, comprueban los tres escenarios de consumo del TFG y validan el enlace para compartir cada proyecto. Las pruebas bloquean el despliegue ante enlaces internos rotos y avisan de respuestas externas que requieren revisión.

## Perfil para selección y navegación

Las rutas `recruiter/` y `en/recruiter/` presentan la experiencia, los tres proyectos, la formación, los idiomas, el correo y el CV. En la portada, «Logros técnicos» enlaza al código y la documentación públicos. Las tecnologías se enlazan únicamente cuando hay un ejemplo de uso identificado. La vista orientativa de LinkedIn y WhatsApp usa la imagen Open Graph de la página.

La portada y la ficha de selección permiten descargar códigos QR en PNG, generados localmente durante la compilación para cada idioma. [QR del portfolio](https://manuelgnz05.github.io/portfolio-mgc/qr-home-es.png) · [QR de selección](https://manuelgnz05.github.io/portfolio-mgc/qr-recruiter-es.png)

La primera entrada a la raíz sin parámetros ni fragmento usa inglés si el navegador lo tiene como idioma principal. El resto de los idiomas abre español. El selector guarda la elección manual en `mgc-lang`. Las rutas de proyecto y los enlaces directos a secciones respetan su idioma. El cambio de tema respeta la preferencia de movimiento reducido. Las flechas, Inicio y Fin permiten recorrer los componentes de arquitectura.

Tras la primera visita, el service worker devuelve una página de recuperación en el idioma de la ruta cuando falla la red durante una navegación. No guarda mensajes, documentos ni el historial de páginas.

## Dominio opcional

Sin la variable `MGC_SITE_URL`, se utiliza GitHub Pages en `/portfolio-mgc/`. Para migrar a un dominio propio, configura primero la propiedad y los DNS en Pages. Define después esa variable de Actions con el origen HTTPS del sitio sin subrutas y ejecuta el flujo. La compilación adapta la ruta base, el sitemap y robots.txt. La variable por sí sola no registra el dominio ni cambia los DNS.


</details>
