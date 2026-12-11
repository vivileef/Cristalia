/**
 * Generador determinista de al menos 100 solicitudes de prueba
 * para evaluar el rendimiento de renderizado (ScrollView vs FlatList).
 */

const CLIENTES = [
    'Constructora Andina S.A.',
    'Edificio Mirador',
    'Clínica San Lucas',
    'Hotel Plaza Mayor',
    'Residencial Los Pinos',
    'Comercial El Dorado',
    'Estudio Arquitectura Norte',
    'Colegio Santa María',
    'Oficinas Torre Central',
    'Locales Galería Sur',
];

const SERVICIOS = [
    'Ventanal templado 10mm',
    'Puerta corrediza aluminio',
    'Mampara de baño esmerilada',
    'Baranda de vidrio laminado',
    'Fachada flotante doble vidrio',
    'Espejo biselado a medida',
    'División de oficina acústica',
    'Techo policarbonato y aluminio',
];

const ESTADOS = ['cotizado', 'aprobado', 'en_proceso', 'instalado', 'cobrado'];

export const generarSolicitudesPrueba = (cantidad = 120) => {
    const lista = [];
    for (let i = 1; i <= cantidad; i++) {
        const codigo = String(i).padStart(3, '0');
        const cliente = CLIENTES[(i - 1) % CLIENTES.length];
        const servicio = SERVICIOS[(i - 1) % SERVICIOS.length];
        const estado = ESTADOS[(i - 1) % ESTADOS.length];
        const monto = 180 + ((i * 37) % 1450);
        const dia = String(((i - 1) % 28) + 1).padStart(2, '0');
        const mes = String(((i - 1) % 12) + 1).padStart(2, '0');

        lista.push({
            id: `SOL-${codigo}`,
            cliente: `${cliente} #${codigo}`,
            servicio,
            estado,
            monto,
            fecha: `${dia}/${mes}/2026`,
            prioridad: i % 5 === 0 ? 'Alta' : 'Normal',
        });
    }
    return lista;
};

export const SOLICITUDES_PRUEBA_120 = generarSolicitudesPrueba(120);
