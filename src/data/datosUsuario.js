/** Perfil de la administradora (coincide con login demo). */
export const usuario = {
    iniciales: process.env.EXPO_PUBLIC_DEMO_INITIALS || 'CT',
    nombre: process.env.EXPO_PUBLIC_DEMO_NAME || 'Equipo de prueba',
    rol: 'Administradora',
    empresa: 'Cristalia',
    telefono: process.env.EXPO_PUBLIC_DEMO_PHONE || 'No registrado',
    correo: process.env.EXPO_PUBLIC_DEMO_EMAIL || 'No registrado',
};

export const avisosIniciales = [];
