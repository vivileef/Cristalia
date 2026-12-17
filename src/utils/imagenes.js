import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { Platform } from 'react-native';
import { mostrarAviso } from './feedback';

const MAX_FOTO_REFERENCIA = 2_000_000;

async function permisoCamaraConcedido() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status === 'granted') return true;
    mostrarAviso('Permiso necesario', 'Activa el acceso a la cámara en ajustes del dispositivo.');
    return false;
}

async function permisoGaleriaConcedido() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status === 'granted') return true;
    mostrarAviso('Permiso necesario', 'Activa el acceso a fotos para elegir una imagen.');
    return false;
}

async function uriDesdeResultado(result) {
    if (result.canceled || !result.assets?.length) return null;

    const asset = result.assets[0];
    try {
        const manipulator = ImageManipulator.manipulate(asset.uri);
        if (asset.width >= asset.height && asset.width > 1280) {
            manipulator.resize({ width: 1280 });
        } else if (asset.height > 1280) {
            manipulator.resize({ height: 1280 });
        }

        const image = await manipulator.renderAsync();
        const optimized = await image.saveAsync({
            format: SaveFormat.JPEG,
            compress: 0.65,
            base64: true,
        });

        if (!optimized.base64) {
            throw new Error('No se pudo preparar la imagen para guardarla.');
        }

        const uri = `data:image/jpeg;base64,${optimized.base64}`;
        if (uri.length > MAX_FOTO_REFERENCIA) {
            mostrarAviso(
                'La imagen es demasiado grande',
                'Elige una imagen con menos detalle para poder guardarla.',
            );
            return null;
        }

        return uri;
    } catch (error) {
        const detalle = error instanceof Error ? error.message : 'Intenta con otra imagen.';
        mostrarAviso('No se pudo preparar la foto', detalle);
        return null;
    }
}

export async function abrirGaleria() {
    if (!(await permisoGaleriaConcedido())) return null;
    const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 1,
    });
    return uriDesdeResultado(result);
}

export async function abrirCamara() {
    if (!(await permisoCamaraConcedido())) return null;
    if (Platform.OS === 'android') {
        await ImagePicker.requestMediaLibraryPermissionsAsync();
    }
    const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 1,
    });
    return uriDesdeResultado(result);
}
