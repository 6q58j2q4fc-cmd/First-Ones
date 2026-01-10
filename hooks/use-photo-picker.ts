import { useState, useCallback } from 'react';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { Platform, Alert } from 'react-native';

export interface PhotoAsset {
  uri: string;
  width: number;
  height: number;
  type?: string;
  fileName?: string;
}

interface UsePhotoPickerOptions {
  maxPhotos?: number;
  aspectRatio?: [number, number];
  quality?: number;
}

export function usePhotoPicker(options: UsePhotoPickerOptions = {}) {
  const { maxPhotos = 6, aspectRatio = [4, 5], quality = 0.8 } = options;
  const [photos, setPhotos] = useState<PhotoAsset[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const requestCameraPermission = useCallback(async () => {
    if (Platform.OS === 'web') return true;
    
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Camera Permission Required',
        'Please enable camera access in your device settings to take photos.',
        [{ text: 'OK' }]
      );
      return false;
    }
    return true;
  }, []);

  const requestMediaLibraryPermission = useCallback(async () => {
    if (Platform.OS === 'web') return true;
    
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Photo Library Permission Required',
        'Please enable photo library access in your device settings to select photos.',
        [{ text: 'OK' }]
      );
      return false;
    }
    return true;
  }, []);

  const processImage = useCallback(async (uri: string): Promise<PhotoAsset> => {
    try {
      // Resize and compress the image
      const manipulated = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 1080 } }],
        { compress: quality, format: ImageManipulator.SaveFormat.JPEG }
      );
      
      return {
        uri: manipulated.uri,
        width: manipulated.width,
        height: manipulated.height,
        type: 'image/jpeg',
      };
    } catch (error) {
      console.error('Error processing image:', error);
      // Return original if processing fails
      return { uri, width: 0, height: 0 };
    }
  }, [quality]);

  const takePhoto = useCallback(async () => {
    if (photos.length >= maxPhotos) {
      Alert.alert('Maximum Photos', `You can only add up to ${maxPhotos} photos.`);
      return null;
    }

    const hasPermission = await requestCameraPermission();
    if (!hasPermission) return null;

    setIsLoading(true);
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: aspectRatio,
        quality: 1,
      });

      if (!result.canceled && result.assets[0]) {
        const processed = await processImage(result.assets[0].uri);
        setPhotos((prev) => [...prev, processed]);
        return processed;
      }
      return null;
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo. Please try again.');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [photos.length, maxPhotos, requestCameraPermission, aspectRatio, processImage]);

  const pickFromGallery = useCallback(async (allowMultiple = false) => {
    const remainingSlots = maxPhotos - photos.length;
    if (remainingSlots <= 0) {
      Alert.alert('Maximum Photos', `You can only add up to ${maxPhotos} photos.`);
      return null;
    }

    const hasPermission = await requestMediaLibraryPermission();
    if (!hasPermission) return null;

    setIsLoading(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: !allowMultiple,
        allowsMultipleSelection: allowMultiple,
        selectionLimit: allowMultiple ? remainingSlots : 1,
        aspect: aspectRatio,
        quality: 1,
      });

      if (!result.canceled && result.assets.length > 0) {
        const processedPhotos: PhotoAsset[] = [];
        for (const asset of result.assets.slice(0, remainingSlots)) {
          const processed = await processImage(asset.uri);
          processedPhotos.push(processed);
        }
        setPhotos((prev) => [...prev, ...processedPhotos]);
        return processedPhotos;
      }
      return null;
    } catch (error) {
      console.error('Error picking photos:', error);
      Alert.alert('Error', 'Failed to select photos. Please try again.');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [photos.length, maxPhotos, requestMediaLibraryPermission, aspectRatio, processImage]);

  const removePhoto = useCallback((index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const reorderPhotos = useCallback((fromIndex: number, toIndex: number) => {
    setPhotos((prev) => {
      const newPhotos = [...prev];
      const [removed] = newPhotos.splice(fromIndex, 1);
      newPhotos.splice(toIndex, 0, removed);
      return newPhotos;
    });
  }, []);

  const setMainPhoto = useCallback((index: number) => {
    if (index === 0) return;
    reorderPhotos(index, 0);
  }, [reorderPhotos]);

  const clearPhotos = useCallback(() => {
    setPhotos([]);
  }, []);

  return {
    photos,
    setPhotos,
    isLoading,
    takePhoto,
    pickFromGallery,
    removePhoto,
    reorderPhotos,
    setMainPhoto,
    clearPhotos,
    canAddMore: photos.length < maxPhotos,
    remainingSlots: maxPhotos - photos.length,
  };
}
