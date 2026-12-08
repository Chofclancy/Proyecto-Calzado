const estilosService = require('../services/estilosService');

async function crear(req, res) {
    const estilo = await estilosService.crear(req.body);
    res.status(201).json({ ok: true, estilo: estilo });
}

async function listar(req, res) {
    const resultado = await estilosService.listar(req.consultaEstilos);
    res.status(200).json({
        ok: true,
        estilos: resultado.estilos,
        paginacion: {
            page: resultado.page,
            limit: resultado.limit,
            totalRegistros: resultado.totalRegistros,
            totalPaginas: resultado.totalPaginas
        }
    });
}

async function obtenerPorId(req, res) {
    const estilo = await estilosService.obtenerPorId(req.params.id);
    res.status(200).json({ ok: true, estilo: estilo });
}

async function actualizar(req, res) {
    const estilo = await estilosService.actualizar(req.params.id, req.body);
    res.status(200).json({ ok: true, estilo: estilo });
}

async function eliminar(req, res) {
    const estilo = await estilosService.eliminar(req.params.id);
    res.status(200).json({ ok: true, estilo: estilo });
}

module.exports = {
    crear: crear,
    listar: listar,
    obtenerPorId: obtenerPorId,
    actualizar: actualizar,
    eliminar: eliminar
};
