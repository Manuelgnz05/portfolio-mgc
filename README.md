# MGC · Manuel González Caballero

[Portfolio en GitHub Pages](https://manuelgnz05.github.io/portfolio-mgc/) · [Currículum en español](https://raw.githubusercontent.com/Manuelgnz05/Manuelgnz05/main/CV-ES.pdf)

Portfolio personal desarrollado con Astro 7, TypeScript y CSS. La página reúne proyectos, experiencia, tecnologías, formación, idiomas y contacto. El tema inicial sigue las preferencias del sistema y la elección manual se guarda en el navegador.

## Desarrollo local

Usa Node.js 22.23.4 o superior y npm.

```sh
npm ci
npx astro dev --background
npx astro dev status
npx astro dev logs
npx astro dev stop
npm run build
npm run preview
```

## Estructura

- `src/pages/index.astro` define el orden de las secciones.
- `src/layouts/Layout.astro` contiene los metadatos, la paleta MGC, la tipografía y los estilos compartidos.
- `src/components/` agrupa los componentes de cada sección y sus elementos individuales.
- `src/data/` contiene los seis archivos JSON. La sección de certificaciones se oculta cuando su lista está vacía.
- `public/` contiene el monograma, la fotografía y los recursos estáticos.

## Proyectos

Los destacados se mantienen en `src/data/proyectos.json`. Esto permite incluir proyectos en equipo alojados en otras organizaciones y ofrecer varios enlaces por proyecto.

```json
{
  "title": "Portfolio MGC",
  "description": "Portfolio personal publicado en GitHub Pages.",
  "technologies": ["Astro", "TypeScript", "CSS"],
  "links": [{"label": "Código fuente", "url": "https://github.com/Manuelgnz05/portfolio-mgc"}]
}
```

Al abrir la página, `Proyectos.astro` consulta la API pública de GitHub sin credenciales. Muestra hasta cuatro repositorios personales ordenados por su último push. Excluye forks, archivados, el perfil y el propio portfolio. Si la API no responde, los destacados y el enlace a todos los repositorios siguen disponibles.

## Despliegue

Cada push a `main` ejecuta `.github/workflows/astro.yml` para compilar y publicar `dist/`. La ruta base es `/portfolio-mgc`. El botón del CV utiliza el archivo público `CV-ES.pdf` del repositorio de perfil. El contacto abre el cliente de correo del visitante.
