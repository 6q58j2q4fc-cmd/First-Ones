import { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Modal,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
} from 'react-native-reanimated';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';
import { usePhotoPicker, PhotoAsset } from '@/hooks/use-photo-picker';

interface PhotoUploadGridProps {
  photos: PhotoAsset[];
  onPhotosChange: (photos: PhotoAsset[]) => void;
  maxPhotos?: number;
}

export function PhotoUploadGrid({
  photos,
  onPhotosChange,
  maxPhotos = 6,
}: PhotoUploadGridProps) {
  const colors = useColors();
  const [showActionSheet, setShowActionSheet] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  
  const {
    isLoading,
    takePhoto,
    pickFromGallery,
  } = usePhotoPicker({ maxPhotos });

  const handleAddPhoto = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSelectedIndex(null);
    setShowActionSheet(true);
  };

  const handlePhotoPress = (index: number) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSelectedIndex(index);
    setShowActionSheet(true);
  };

  const handleTakePhoto = async () => {
    setShowActionSheet(false);
    const photo = await takePhoto();
    if (photo) {
      if (selectedIndex !== null) {
        // Replace existing photo
        const newPhotos = [...photos];
        newPhotos[selectedIndex] = photo;
        onPhotosChange(newPhotos);
      } else {
        // Add new photo
        onPhotosChange([...photos, photo]);
      }
    }
  };

  const handlePickFromGallery = async () => {
    setShowActionSheet(false);
    const picked = await pickFromGallery(selectedIndex === null);
    if (picked) {
      if (selectedIndex !== null && picked.length > 0) {
        // Replace existing photo
        const newPhotos = [...photos];
        newPhotos[selectedIndex] = picked[0];
        onPhotosChange(newPhotos);
      } else {
        // Add new photos
        onPhotosChange([...photos, ...picked]);
      }
    }
  };

  const handleRemovePhoto = () => {
    if (selectedIndex !== null) {
      const newPhotos = photos.filter((_, i) => i !== selectedIndex);
      onPhotosChange(newPhotos);
    }
    setShowActionSheet(false);
  };

  const handleSetAsMain = () => {
    if (selectedIndex !== null && selectedIndex > 0) {
      const newPhotos = [...photos];
      const [photo] = newPhotos.splice(selectedIndex, 1);
      newPhotos.unshift(photo);
      onPhotosChange(newPhotos);
    }
    setShowActionSheet(false);
  };

  const renderPhotoSlot = (index: number) => {
    const photo = photos[index];
    const isMain = index === 0;
    const isEmpty = !photo;

    if (isEmpty && index >= photos.length + 1) {
      // Don't show empty slots beyond the next available
      return null;
    }

    return (
      <Pressable
        key={index}
        style={({ pressed }) => [
          styles.photoSlot,
          isMain && styles.mainPhotoSlot,
          { 
            backgroundColor: colors.surface,
            borderColor: isEmpty ? colors.border : 'transparent',
          },
          pressed && { opacity: 0.8, transform: [{ scale: 0.98 }] },
        ]}
        onPress={() => isEmpty ? handleAddPhoto() : handlePhotoPress(index)}
      >
        {photo ? (
          <>
            <Image
              source={{ uri: photo.uri }}
              style={styles.photoImage}
              contentFit="cover"
              transition={200}
            />
            {isMain && (
              <View style={[styles.mainBadge, { backgroundColor: colors.primary }]}>
                <Text style={styles.mainBadgeText}>Main</Text>
              </View>
            )}
            <View style={[styles.editOverlay, { backgroundColor: 'rgba(0,0,0,0.3)' }]}>
              <IconSymbol name="pencil" size={16} color="#fff" />
            </View>
          </>
        ) : (
          <View style={styles.emptySlot}>
            <View style={[styles.addIcon, { backgroundColor: colors.primary + '20' }]}>
              <IconSymbol name="plus" size={24} color={colors.primary} />
            </View>
            {isMain && (
              <Text style={[styles.addText, { color: colors.muted }]}>Add Photo</Text>
            )}
          </View>
        )}
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      {/* Photo Grid */}
      <View style={styles.grid}>
        {/* Main photo (larger) */}
        <View style={styles.mainColumn}>
          {renderPhotoSlot(0)}
        </View>
        
        {/* Secondary photos (smaller grid) */}
        <View style={styles.secondaryColumn}>
          <View style={styles.secondaryRow}>
            {renderPhotoSlot(1)}
            {renderPhotoSlot(2)}
          </View>
          <View style={styles.secondaryRow}>
            {renderPhotoSlot(3)}
            {renderPhotoSlot(4)}
          </View>
        </View>
      </View>

      {/* Additional slot */}
      {photos.length < maxPhotos && photos.length >= 5 && (
        <Pressable
          style={[styles.addMoreButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={handleAddPhoto}
        >
          <IconSymbol name="plus" size={20} color={colors.primary} />
          <Text style={[styles.addMoreText, { color: colors.primary }]}>Add More Photos</Text>
        </Pressable>
      )}

      {/* Tips */}
      <View style={[styles.tips, { backgroundColor: colors.surface }]}>
        <IconSymbol name="lightbulb.fill" size={18} color={colors.warning} />
        <Text style={[styles.tipsText, { color: colors.muted }]}>
          Profiles with 4+ photos get 2x more matches. Show your personality!
        </Text>
      </View>

      {/* Loading Overlay */}
      {isLoading && (
        <View style={styles.loadingOverlay}>
          <View style={[styles.loadingBox, { backgroundColor: colors.background }]}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.foreground }]}>
              Processing photo...
            </Text>
          </View>
        </View>
      )}

      {/* Action Sheet Modal */}
      <Modal
        visible={showActionSheet}
        transparent
        animationType="fade"
        onRequestClose={() => setShowActionSheet(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowActionSheet(false)}
        >
          <View style={[styles.actionSheet, { backgroundColor: colors.background }]}>
            <View style={[styles.actionSheetHandle, { backgroundColor: colors.border }]} />
            
            <Text style={[styles.actionSheetTitle, { color: colors.foreground }]}>
              {selectedIndex !== null ? 'Edit Photo' : 'Add Photo'}
            </Text>

            <Pressable
              style={[styles.actionButton, { backgroundColor: colors.surface }]}
              onPress={handleTakePhoto}
            >
              <IconSymbol name="camera.fill" size={22} color={colors.primary} />
              <Text style={[styles.actionButtonText, { color: colors.foreground }]}>
                Take Photo
              </Text>
            </Pressable>

            <Pressable
              style={[styles.actionButton, { backgroundColor: colors.surface }]}
              onPress={handlePickFromGallery}
            >
              <IconSymbol name="photo.fill" size={22} color={colors.primary} />
              <Text style={[styles.actionButtonText, { color: colors.foreground }]}>
                Choose from Library
              </Text>
            </Pressable>

            {selectedIndex !== null && selectedIndex > 0 && (
              <Pressable
                style={[styles.actionButton, { backgroundColor: colors.surface }]}
                onPress={handleSetAsMain}
              >
                <IconSymbol name="star.fill" size={22} color={colors.warning} />
                <Text style={[styles.actionButtonText, { color: colors.foreground }]}>
                  Set as Main Photo
                </Text>
              </Pressable>
            )}

            {selectedIndex !== null && (
              <Pressable
                style={[styles.actionButton, { backgroundColor: colors.error + '15' }]}
                onPress={handleRemovePhoto}
              >
                <IconSymbol name="trash.fill" size={22} color={colors.error} />
                <Text style={[styles.actionButtonText, { color: colors.error }]}>
                  Remove Photo
                </Text>
              </Pressable>
            )}

            <Pressable
              style={[styles.cancelButton, { borderColor: colors.border }]}
              onPress={() => setShowActionSheet(false)}
            >
              <Text style={[styles.cancelButtonText, { color: colors.foreground }]}>
                Cancel
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  grid: {
    flexDirection: 'row',
    gap: 8,
  },
  mainColumn: {
    flex: 1.2,
  },
  secondaryColumn: {
    flex: 1,
    gap: 8,
  },
  secondaryRow: {
    flexDirection: 'row',
    flex: 1,
    gap: 8,
  },
  photoSlot: {
    flex: 1,
    aspectRatio: 0.8,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderStyle: 'dashed',
  },
  mainPhotoSlot: {
    aspectRatio: 0.75,
    borderWidth: 0,
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  mainBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  mainBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  editOverlay: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptySlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: {
    fontSize: 12,
    fontWeight: '500',
  },
  addMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  addMoreText: {
    fontSize: 14,
    fontWeight: '600',
  },
  tips: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: 12,
  },
  tipsText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  loadingBox: {
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  actionSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 40,
    gap: 12,
  },
  actionSheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 8,
  },
  actionSheetTitle: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 12,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  cancelButton: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    marginTop: 8,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
