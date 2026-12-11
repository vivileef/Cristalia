export function parsearImporte(valor) {
    const texto = String(valor ?? '').trim().replace(',', '.');
    if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(texto)) return null;
    const importe = Number(texto);
    return Number.isFinite(importe) && importe >= 0 ? redondearDinero(importe) : null;
}

export function redondearDinero(valor) {
    return Math.round((valor + Number.EPSILON) * 100) / 100;
}
