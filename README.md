# UniGo

Aplicación web progresiva para la comunidad del Campus Laureles: rutas del bus institucional, alertas del servicio y viajes compartidos entre estudiantes con correo @upb.edu.co.

Proyecto académico · Electiva I - Diseño de aplicaciones web I · Corporación Universitaria Iberoamericana · 2026.
Autora: Karen Steffany Ortegón Alemán.

## Estructura

```
unigo/
├── index.html        Página del proyecto (información y video)
├── app.html          Aplicación (pantallas W-01 a W-13 del wireframe)
├── manifest.json     Datos para instalar la PWA en el celular
├── css/
│   ├── base.css      Tokens del UI Kit, tipografía, botones e insignias
│   ├── app.css       Diseño de la aplicación (mobile-first + escritorio)
│   └── landing.css   Diseño de la página del proyecto
├── js/
│   ├── config.js     URL del video y datos del proyecto
│   ├── icons.js      Íconos SVG
│   ├── data.js       Datos de ejemplo (rutas, alertas, viajes)
│   ├── app.js        Navegación, pantallas y validaciones
│   └── landing.js    Menú, video y datos de la página del proyecto
└── img/favicon.svg
```

## Cómo probarlo

Abre `index.html` en el navegador. Para entrar a la aplicación usa cualquier correo que termine en `@upb.edu.co` y cualquier contraseña. Los datos se guardan en el navegador; desde Perfil se pueden restablecer.

## Agregar el video

En `js/config.js`, pega en `videoUrl` el código para insertar de OneDrive o la URL de YouTube o Google Drive.

Este sitio es un ejercicio de clase y no está afiliado a la Universidad Pontificia Bolivariana. Los datos son de ejemplo.
