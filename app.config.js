/** Proyecto EAS: @velyevy/cristalia-solicitudes */
const projectId = '5547a1cb-1ce3-46fc-a3e6-54a71ba5f117';

/**
 * development → APK con dev client para desarrollo.
 * preview → APK standalone (abre sin PC).
 * Metro: EXPO_USE_DEV_CLIENT=1 solo con npm run start:apk*.
 */
const appVariant = process.env.APP_VARIANT || '';
const useDevClientNative =
    appVariant === 'development' ||
    process.env.EXPO_USE_DEV_CLIENT === '1' ||
    (process.env.EAS_BUILD === 'true' && appVariant !== 'preview');

module.exports = {
    expo: {
        name: 'Cristalia Equipo',
        slug: 'cristalia-solicitudes',
        scheme: 'cristalia-solicitudes',
        owner: 'velyevy',
        version: '1.0.1',
        orientation: 'portrait',
        icon: './assets/icon.png',
        userInterfaceStyle: 'light',
        ios: {
            supportsTablet: true,
        },
        android: {
            package: 'ec.edu.ejemplo.cristalia.equipo',
            versionCode: 2,
            adaptiveIcon: {
                backgroundColor: '#E6F4FE',
                foregroundImage: './assets/android-icon-foreground.png',
                backgroundImage: './assets/android-icon-background.png',
                monochromeImage: './assets/android-icon-monochrome.png',
            },
        },
        web: {
            favicon: './assets/favicon.png',
        },
        plugins: [
            ...(useDevClientNative ? ['expo-dev-client'] : []),
            'expo-font',
            'expo-secure-store',
        ],
        extra: {
            eas: {
                projectId,
            },
        },
    },
};
