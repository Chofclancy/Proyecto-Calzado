
# API de Nóminas

## Consultar historial de nóminas

**Método:** GET

**Endpoint:** `/api/v1/nominas`

**Autenticación:** Bearer Token (JWT)

La respuesta incluye únicamente las nóminas del usuario autenticado. Admite
paginación y los siguientes filtros opcionales:

| Parámetro | Uso |
| --- | --- |
| `estado` | `abierta` o `cerrada` |
| `fechaDesde`, `fechaHasta` | Rango inclusivo aplicado a la fecha de apertura |
| `estilo` | Texto parcial que coincide con el nombre o código del estilo |
| `pagina`, `limite` | Número de página y resultados por página |

## Consultar detalle de una nómina

**Método:** GET

**Endpoint:** `/api/v1/nominas/:id`

**Autenticación:** Bearer Token (JWT)

La respuesta contiene la información de la nómina, sus tareas registradas, el desglose de trabajo por día y los totales acumulados.

### Ejemplo de respuesta

{
  "ok": true,
  "nomina": {
    "id": "675a12345678901234567890",
    "estado": "abierta",
    "fechaApertura": "2026-12-06T10:00:00.000Z",
    "fechaCierre": null,
    "tareas": [
      {
        "_id": "675a98765432109876543210",
        "fecha": "2026-12-06T12:00:00.000Z",
        "estilo": {
          "codigo": "E-101",
          "nombre": "Bota",
          "precioPorPar": 20
        },
        "pares": 12,
        "precioPorPar": 18.5,
        "subtotal": 222
      }
    ],
    "porDia": [
      {
        "fecha": "2026-12-06",
        "pares": 12,
        "subtotal": 222
      }
    ],
    "totalPares": 12,
    "totalPagar": 222,
    "notas": ""
  }
}

### Consideraciones

- Cada usuario solamente puede consultar sus propias nóminas.
- El precio por par se conserva en cada tarea al momento de su registro.
- El subtotal corresponde a pares multiplicados por precio por par.
- El desglose por día agrupa las tareas según su fecha.
- Una nómina cerrada no permite modificar sus tareas.
