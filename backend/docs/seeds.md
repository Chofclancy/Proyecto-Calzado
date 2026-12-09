# Seeds de desarrollo

Desde la raíz del repositorio, ejecuta:

```sh
npm run seed
```

El comando utiliza `Backend/.env` y requiere `MONGODB_URI`. Los pasos se ejecutan
secuencialmente y el proceso termina con error si una etapa falla:

1. Usuarios de prueba.
2. Diez estilos de prueba con imágenes locales del backend.
3. Notas privadas asociadas a usuarios y estilos de prueba.
4. Nóminas abiertas y cerradas con tareas y precios congelados.

Los seeds pueden repetirse: actualizan los usuarios y estilos de prueba y usan
identificadores estables para las notas y nóminas de ejemplo. También se pueden
ejecutar etapas individuales desde `Backend` con `npm run seed:usuarios`,
`npm run seed:estilos`, `npm run seed:notas` y `npm run seed:nominas`.
