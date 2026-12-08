function Pendiente(props) {
    return (
        <div className="status-page">
            <section className="status-card state-card">
                <span className="status-symbol" aria-hidden="true">···</span>
                <p className="page-eyebrow">En preparación</p>
                <h1 className="page-title">{props.titulo}</h1>
                <p className="page-description">
                    Esta sección todavía está en desarrollo. Pronto encontrarás aquí nuevas herramientas para tu trabajo.
                </p>
            </section>
        </div>
    );
}

export default Pendiente;