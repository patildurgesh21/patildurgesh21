import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { Alert } from 'react-native';
import * as FileSystem from 'expo-file-system';

export const pickImage = async () => {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  
  if (status !== 'granted') {
    Alert.alert('Permission needed', 'Please allow access to photos');
    return null;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    quality: 0.7,
    base64: true,
  });

  if (!result.canceled && result.assets[0]) {
    return {
      type: 'image',
      name: result.assets[0].uri.split('/').pop() || 'image.jpg',
      data: result.assets[0].base64,
      uri: result.assets[0].uri,
    };
  }

  return null;
};

export const takePicture = async () => {
  const { status } = await ImagePicker.requestCameraPermissionsAsync();
  
  if (status !== 'granted') {
    Alert.alert('Permission needed', 'Please allow camera access');
    return null;
  }

  const result = await ImagePicker.launchCameraAsync({
    allowsEditing: true,
    quality: 0.7,
    base64: true,
  });

  if (!result.canceled && result.assets[0]) {
    return {
      type: 'image',
      name: `photo_${Date.now()}.jpg`,
      data: result.assets[0].base64,
      uri: result.assets[0].uri,
    };
  }

  return null;
};

export const pickDocument = async () => {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: '*/*',
      copyToCacheDirectory: true,
    });

    if (result.canceled) {
      return null;
    }

    if (result.assets && result.assets[0]) {
      const asset = result.assets[0];
      
      // Read file as base64
      const base64 = await FileSystem.readAsStringAsync(asset.uri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      return {
        type: 'document',
        name: asset.name,
        data: base64,
        mimeType: asset.mimeType,
        size: asset.size,
      };
    }

    return null;
  } catch (error) {
    console.error('Error picking document:', error);
    Alert.alert('Error', 'Failed to pick document');
    return null;
  }
};
