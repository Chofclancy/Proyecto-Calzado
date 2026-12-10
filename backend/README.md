# Backend

API REST de Proyecto Calzado, implementada con Node.js, Express y MongoDB mediante Mongoose. Las rutas de la API se montan bajo `/api/v1`.

## Requisitos

- Node.js y npm.
- Una instancia de MongoDB y su URI de conexión.

## Instalación y configuración

Desde esta carpeta:

```powershell
npm install
```

Completa `Backend/.env` con los valores de tu entorno:

| Variable | Uso |
| --- | --- |
| `PORT` | Puerto HTTP del backend; por defecto, `3000` |
| `MONGODB_URI` | URI de conexión a MongoDB |
| `JWT_SECRET` | Secreto para firmar y validar tokens |
| `FRONTEND_URL` | Origen del frontend permitido por CORS |
| `BACKEND_URL` | Opcional; URL pública del backend usada para construir las URL de imágenes en el seed. Por defecto usa `http://localhost:<PORT>` |

No publiques el archivo `.env` ni sus valores.

## Ejecución

```powershell
npm run dev
```

Inicia el servidor con Nodemon. Para ejecutarlo sin recarga automática:

```powershell
npm start
```

La comprobación de salud está disponible en `GET /api/v1/health`. Los archivos subidos se sirven desde `/uploads`.

## Seeds de prueba

Desde la raíz del repositorio:

```powershell
npm run seed
```

También se puede ejecutar desde `Backend` con el mismo comando. La secuencia se ejecuta en orden y se detiene si una etapa falla:

1. Usuarios.
2. Quince estilos (cumple el mínimo de 15 documentos de la colección principal).
3. Notas privadas de ejemplo asociadas a usuarios y estilos.
4. Nóminas abiertas y cerradas con tareas.

Los seeds actualizan los registros de prueba existentes en vez de duplicarlos. El seed de usuarios vuelve a establecer la contraseña de prueba `123456`. Para pasos individuales, desde esta carpeta:

```powershell
npm run seed:usuarios
npm run seed:estilos
npm run seed:notas
npm run seed:nominas
```

Ejecuta los pasos individuales respetando el orden anterior. Más detalles en [la guía de seeds](docs/seeds.md).

## Rutas principales

| Ruta | Funcionalidad |
| --- | --- |
| `/api/v1/auth` | Autenticación |
| `/api/v1/estilos` | Catálogo de estilos |
| `/api/v1/notas` | Notas privadas por usuario y estilo |
| `/api/v1/nominas` | Nóminas y tareas |
| `/api/v1/usuarios` | Administración de usuarios |

La mayoría de las rutas requieren un token Bearer. Consulta [el formato de nómina](docs/formato-nomina.md) para el detalle de sus endpoints.
