import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  GestureResponderEvent,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import {
  ArrowClockwise,
  ArrowCounterClockwise,
  Check,
  Images,
  Lightning,
  Scan,
  Sparkle,
  X,
} from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  clampNormalizedCropRect,
  denormalizeCropRect,
  getDefaultNormalizedCropRect,
  mapViewfinderGuideToNormalizedCrop,
  NormalizedCropRect,
  SCAN_ASPECT_LABELS,
  SCAN_ASPECT_RATIOS,
  ScanAspectPreset,
  VaultPhotoAttachment,
} from '@/core/validation/attachments';
import { radius, spacing, typography } from '@/theme/tokens';

interface WorkingImage {
  uri: string;
  width: number;
  height: number;
}

interface CardScannerModalProps {
  visible: boolean;
  slotLabel: string;
  initialSource?: 'camera' | 'gallery';
  defaultAspect?: ScanAspectPreset;
  recalibratePhoto?: VaultPhotoAttachment | null;
  onCancel: () => void;
  onComplete: (result: { uri: string; width: number; height: number }) => void;
}

type HandleCorner = 'tl' | 'tr' | 'bl' | 'br';

const PRESETS: ScanAspectPreset[] = ['card', 'passport', 'free'];

export function CardScannerModal(props: CardScannerModalProps) {
  if (!props.visible) return null;
  return <CardScannerModalInner {...props} />;
}

function CardScannerModalInner({
  slotLabel,
  initialSource = 'camera',
  defaultAspect = 'card',
  recalibratePhoto = null,
  onCancel,
  onComplete,
}: CardScannerModalProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);

  const [step, setStep] = useState<'camera' | 'crop'>(
    recalibratePhoto ? 'crop' : 'camera',
  );
  const [aspectPreset, setAspectPreset] = useState<ScanAspectPreset>(defaultAspect);
  const [torchOn, setTorchOn] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [previewSize, setPreviewSize] = useState({ width: 0, height: 0 });
  const [stageContainer, setStageContainer] = useState({ width: 0, height: 0 });

  const [workingImage, setWorkingImage] = useState<WorkingImage | null>(
    recalibratePhoto
      ? {
          uri: recalibratePhoto.uri,
          width: recalibratePhoto.width,
          height: recalibratePhoto.height,
        }
      : null,
  );
  const [cropRect, setCropRect] = useState<NormalizedCropRect>(() =>
    recalibratePhoto
      ? getDefaultNormalizedCropRect(
          recalibratePhoto.width,
          recalibratePhoto.height,
          defaultAspect,
          0.92,
        )
      : { x: 0.08, y: 0.14, w: 0.84, h: 0.72 },
  );

  const hasAutoLaunchedGallery = useRef(false);
  const dragSessionRef = useRef<{
    pageX: number;
    pageY: number;
    startRect: NormalizedCropRect;
  } | null>(null);

  const displayBox = (() => {
    if (!workingImage || stageContainer.width <= 0 || stageContainer.height <= 0) {
      return { width: 0, height: 0 };
    }
    const imgRatio = workingImage.width / Math.max(1, workingImage.height);
    const stageRatio = stageContainer.width / Math.max(1, stageContainer.height);
    if (imgRatio > stageRatio) {
      return {
        width: stageContainer.width,
        height: stageContainer.width / imgRatio,
      };
    }
    return {
      width: stageContainer.height * imgRatio,
      height: stageContainer.height,
    };
  })();

  const guideDimensions = (() => {
    const maxW = Math.max(220, previewSize.width - 48);
    const maxH = Math.max(180, previewSize.height - 96);
    const ratio = SCAN_ASPECT_RATIOS[aspectPreset] ?? 1.25;
    let w = maxW;
    let h = w / ratio;
    if (h > maxH) {
      h = maxH;
      w = h * ratio;
    }
    return { width: Math.round(w), height: Math.round(h) };
  })();

  const openCropWithImage = (
    img: WorkingImage,
    preset: ScanAspectPreset = aspectPreset,
    fill = 0.88,
  ) => {
    setWorkingImage(img);
    setCropRect(getDefaultNormalizedCropRect(img.width, img.height, preset, fill));
    setErrorMsg(null);
    setStep('crop');
  };

  const handlePickGallery = async () => {
    if (busy) return;
    setErrorMsg(null);
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 1,
      });
      if (res.canceled || !res.assets?.[0]) {
        if (initialSource === 'gallery' && !workingImage) {
          onCancel();
        }
        return;
      }
      const asset = res.assets[0];
      openCropWithImage(
        {
          uri: asset.uri,
          width: Math.max(1, asset.width),
          height: Math.max(1, asset.height),
        },
        aspectPreset,
        0.9,
      );
    } catch {
      setErrorMsg('Could not open photo library.');
    }
  };

  useEffect(() => {
    if (initialSource === 'gallery' && !recalibratePhoto && !hasAutoLaunchedGallery.current) {
      hasAutoLaunchedGallery.current = true;
      void handlePickGallery();
    }
  });

  const handleSnapCard = async () => {
    if (!cameraRef.current || !cameraReady || busy) return;
    setBusy(true);
    setErrorMsg(null);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});

    try {
      const captured = await cameraRef.current.takePictureAsync({ quality: 0.92 });
      const guideCropNorm = mapViewfinderGuideToNormalizedCrop({
        containerWidth: previewSize.width,
        containerHeight: previewSize.height,
        guideWidth: guideDimensions.width,
        guideHeight: guideDimensions.height,
        imageWidth: captured.width,
        imageHeight: captured.height,
        marginScale: 1.12,
      });
      const initialPxCrop = denormalizeCropRect(
        guideCropNorm,
        captured.width,
        captured.height,
      );
      const recalibrated = await manipulateAsync(
        captured.uri,
        [{ crop: initialPxCrop }],
        { compress: 0.94, format: SaveFormat.JPEG },
      );
      openCropWithImage(
        {
          uri: recalibrated.uri,
          width: recalibrated.width,
          height: recalibrated.height,
        },
        aspectPreset,
        0.92,
      );
    } catch {
      setErrorMsg('Could not capture scan. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleSmartEdgeScan = async () => {
    if (busy) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      const result = await CameraView.scanDocumentAsync({ quality: 0.94 });
      const pageUri = result?.pages?.[0];
      if (!pageUri) {
        setBusy(false);
        return;
      }
      Image.getSize(
        pageUri,
        (w, h) => {
          setBusy(false);
          openCropWithImage({ uri: pageUri, width: w, height: h }, 'free', 0.96);
        },
        () => {
          setBusy(false);
          setErrorMsg('Could not read scanned image dimensions.');
        },
      );
    } catch {
      setBusy(false);
      setErrorMsg('Smart document scanner is unavailable on this build.');
    }
  };

  const handleRotate90 = async () => {
    if (!workingImage || busy) return;
    setBusy(true);
    void Haptics.selectionAsync().catch(() => {});
    try {
      const rotated = await manipulateAsync(
        workingImage.uri,
        [{ rotate: 90 }],
        { compress: 0.94, format: SaveFormat.JPEG },
      );
      openCropWithImage(
        { uri: rotated.uri, width: rotated.width, height: rotated.height },
        aspectPreset,
        0.9,
      );
    } catch {
      setErrorMsg('Could not rotate image.');
    } finally {
      setBusy(false);
    }
  };

  const handlePresetChange = (next: ScanAspectPreset) => {
    setAspectPreset(next);
    if (workingImage && step === 'crop') {
      setCropRect(
        getDefaultNormalizedCropRect(workingImage.width, workingImage.height, next, 0.88),
      );
    }
  };

  const handleConfirmCrop = async () => {
    if (!workingImage || busy) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      const px = denormalizeCropRect(cropRect, workingImage.width, workingImage.height);
      const output = await manipulateAsync(
        workingImage.uri,
        [{ crop: px }],
        { compress: 0.9, format: SaveFormat.JPEG },
      );
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {},
      );
      onComplete({ uri: output.uri, width: output.width, height: output.height });
    } catch {
      setErrorMsg('Could not crop image.');
    } finally {
      setBusy(false);
    }
  };

  const startDragSession = (e: GestureResponderEvent) => {
    dragSessionRef.current = {
      pageX: e.nativeEvent.pageX,
      pageY: e.nativeEvent.pageY,
      startRect: cropRect,
    };
  };

  const moveCropBox = (e: GestureResponderEvent) => {
    const session = dragSessionRef.current;
    if (!session || displayBox.width <= 0 || displayBox.height <= 0) return;
    const dx = (e.nativeEvent.pageX - session.pageX) / displayBox.width;
    const dy = (e.nativeEvent.pageY - session.pageY) / displayBox.height;
    setCropRect(
      clampNormalizedCropRect({
        ...session.startRect,
        x: session.startRect.x + dx,
        y: session.startRect.y + dy,
      }),
    );
  };

  const resizeCropCorner = (corner: HandleCorner, e: GestureResponderEvent) => {
    const session = dragSessionRef.current;
    if (
      !session ||
      displayBox.width <= 0 ||
      displayBox.height <= 0 ||
      !workingImage
    ) {
      return;
    }

    const start = session.startRect;
    const dx = (e.nativeEvent.pageX - session.pageX) / displayBox.width;
    const dy = (e.nativeEvent.pageY - session.pageY) / displayBox.height;
    const targetRatio = SCAN_ASPECT_RATIOS[aspectPreset];

    let left = start.x;
    let top = start.y;
    let right = start.x + start.w;
    let bottom = start.y + start.h;
    const minSize = 0.16;

    if (corner === 'tl' || corner === 'bl') {
      left = Math.min(Math.max(0, start.x + dx), right - minSize);
    } else {
      right = Math.max(Math.min(1, start.x + start.w + dx), left + minSize);
    }

    if (corner === 'tl' || corner === 'tr') {
      top = Math.min(Math.max(0, start.y + dy), bottom - minSize);
    } else {
      bottom = Math.max(Math.min(1, start.y + start.h + dy), top + minSize);
    }

    if (targetRatio) {
      const imgRatio = workingImage.width / Math.max(1, workingImage.height);
      const w = right - left;
      let h = (w * imgRatio) / targetRatio;

      if (corner === 'tl' || corner === 'tr') {
        top = bottom - h;
        if (top < 0) {
          top = 0;
          h = bottom;
          const adjW = (h * targetRatio) / imgRatio;
          if (corner === 'tl') left = Math.max(0, right - adjW);
          else right = Math.min(1, left + adjW);
        }
      } else {
        bottom = top + h;
        if (bottom > 1) {
          bottom = 1;
          h = 1 - top;
          const adjW = (h * targetRatio) / imgRatio;
          if (corner === 'bl') left = Math.max(0, right - adjW);
          else right = Math.min(1, left + adjW);
        }
      }
    }

    setCropRect(
      clampNormalizedCropRect({
        x: left,
        y: top,
        w: right - left,
        h: bottom - top,
      }),
    );
  };

  const boxOverlayStyle = {
    left: cropRect.x * displayBox.width,
    top: cropRect.y * displayBox.height,
    width: cropRect.w * displayBox.width,
    height: cropRect.h * displayBox.height,
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onCancel}>
      <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
        {/* Header bar */}
        <View style={styles.topBar}>
          <Pressable
            accessibilityRole="button"
            onPress={onCancel}
            style={styles.topActionBtn}
          >
            <X size={22} weight="bold" color="#F6F3EF" />
          </Pressable>

          <View style={styles.topCenter}>
            <Scan size={16} weight="bold" color="#FF8232" />
            <Text style={[typography.bodyStrong, { color: '#F6F3EF' }]}>
              {step === 'crop' ? `Recalibrate ${slotLabel}` : `Scan ${slotLabel}`}
            </Text>
          </View>

          {step === 'camera' ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={torchOn ? 'Turn flash off' : 'Turn flash on'}
              onPress={() => setTorchOn((prev) => !prev)}
              style={[
                styles.topActionBtn,
                torchOn ? { backgroundColor: 'rgba(255, 130, 50, 0.25)' } : null,
              ]}
            >
              <Lightning
                size={20}
                weight={torchOn ? 'fill' : 'regular'}
                color={torchOn ? '#FF8232' : '#F6F3EF'}
              />
            </Pressable>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Rotate 90 degrees"
              onPress={() => void handleRotate90()}
              style={styles.topActionBtn}
            >
              <ArrowClockwise size={20} weight="bold" color="#F6F3EF" />
            </Pressable>
          )}
        </View>

        {errorMsg ? (
          <View style={styles.errorBanner}>
            <Text style={[typography.caption, { color: '#F47A7A' }]}>{errorMsg}</Text>
          </View>
        ) : null}

        {step === 'camera' ? (
          <View style={styles.cameraContainer}>
            {!permission ? (
              <View style={styles.centerState}>
                <ActivityIndicator color="#FF8232" />
              </View>
            ) : !permission.granted ? (
              <View style={styles.centerState}>
                <Scan size={40} weight="regular" color="#FF8232" />
                <Text
                  style={[
                    typography.section,
                    { color: '#F6F3EF', textAlign: 'center' },
                  ]}
                >
                  Camera access needed to scan
                </Text>
                <Text
                  style={[
                    typography.label,
                    { color: '#9A9185', textAlign: 'center', maxWidth: 280 },
                  ]}
                >
                  Enable camera access to line up your ATM card or ID inside the frame, or import from your library.
                </Text>
                <View style={styles.permActions}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => void requestPermission()}
                    style={[styles.primaryPillBtn, { backgroundColor: '#FF8232' }]}
                  >
                    <Text style={[typography.bodyStrong, { color: '#0A0A0B' }]}>
                      Allow camera
                    </Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => void handlePickGallery()}
                    style={[styles.secondaryPillBtn, { backgroundColor: '#1C1C21' }]}
                  >
                    <Images size={18} weight="regular" color="#F6F3EF" />
                    <Text style={[typography.bodyStrong, { color: '#F6F3EF' }]}>
                      Choose from library
                    </Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <View
                style={styles.previewWrap}
                onLayout={(e) => {
                  const { width, height } = e.nativeEvent.layout;
                  setPreviewSize({ width, height });
                }}
              >
                <CameraView
                  ref={cameraRef}
                  style={StyleSheet.absoluteFill}
                  facing="back"
                  enableTorch={torchOn}
                  onCameraReady={() => setCameraReady(true)}
                />

                {/* Dimmed mask outside guide frame */}
                <View style={styles.overlayWrap} pointerEvents="none">
                  <View
                    style={[
                      styles.guideFrame,
                      {
                        width: guideDimensions.width,
                        height: guideDimensions.height,
                      },
                    ]}
                  >
                    <View style={[styles.bracket, styles.bTL]} />
                    <View style={[styles.bracket, styles.bTR]} />
                    <View style={[styles.bracket, styles.bBL]} />
                    <View style={[styles.bracket, styles.bBR]} />
                  </View>

                  <View style={styles.guideHintPill}>
                    <Text style={[typography.caption, { color: '#F6F3EF' }]}>
                      Align {slotLabel.toLowerCase()} inside the frame
                    </Text>
                  </View>
                </View>

                {CameraView.isDocumentScannerAvailable ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => void handleSmartEdgeScan()}
                    style={styles.smartScanFloating}
                  >
                    <Sparkle size={14} weight="fill" color="#FF8232" />
                    <Text style={[typography.caption, { color: '#F6F3EF' }]}>
                      Auto-edge scan
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            )}

            {/* Camera Controls Footer */}
            <View style={styles.bottomBar}>
              <View style={styles.aspectRow}>
                {PRESETS.map((id) => {
                  const active = aspectPreset === id;
                  return (
                    <Pressable
                      key={id}
                      accessibilityRole="button"
                      onPress={() => handlePresetChange(id)}
                      style={[
                        styles.aspectPill,
                        {
                          backgroundColor: active ? '#FF8232' : '#1C1C21',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          typography.caption,
                          { color: active ? '#0A0A0B' : '#CFC8BE' },
                        ]}
                      >
                        {SCAN_ASPECT_LABELS[id]}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.shutterRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Choose from gallery"
                  onPress={() => void handlePickGallery()}
                  style={[styles.sideCircleBtn, { backgroundColor: '#1C1C21' }]}
                >
                  <Images size={22} weight="regular" color="#F6F3EF" />
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Capture scan"
                  disabled={!cameraReady || !permission?.granted || busy}
                  onPress={() => void handleSnapCard()}
                  style={({ pressed }) => [
                    styles.shutterOuter,
                    {
                      opacity: !cameraReady || !permission?.granted ? 0.4 : 1,
                      transform: [{ scale: pressed ? 0.94 : 1 }],
                    },
                  ]}
                >
                  {busy ? (
                    <ActivityIndicator color="#0A0A0B" />
                  ) : (
                    <View style={styles.shutterInner} />
                  )}
                </Pressable>

                <View style={styles.sideSpacer} />
              </View>
            </View>
          </View>
        ) : (
          /* Step 2: Recalibrate & Crop Stage */
          <View style={styles.cropRoot}>
            <View
              style={styles.cropStage}
              onLayout={(e) => {
                const { width, height } = e.nativeEvent.layout;
                setStageContainer({ width: Math.max(0, width - 32), height: Math.max(0, height - 24) });
              }}
            >
              {workingImage && displayBox.width > 0 ? (
                <View
                  style={{
                    width: displayBox.width,
                    height: displayBox.height,
                    position: 'relative',
                  }}
                >
                  <Image
                    source={{ uri: workingImage.uri }}
                    style={{
                      width: displayBox.width,
                      height: displayBox.height,
                      borderRadius: radius.sm,
                    }}
                    resizeMode="contain"
                  />

                  {/* Interactive Crop Rectangle */}
                  <View
                    onStartShouldSetResponder={() => true}
                    onMoveShouldSetResponder={() => true}
                    onResponderTerminationRequest={() => false}
                    onResponderGrant={startDragSession}
                    onResponderMove={moveCropBox}
                    style={[styles.cropRectBox, boxOverlayStyle]}
                  >
                    {/* Subtle alignment grid */}
                    <View style={styles.gridRowOverlay} pointerEvents="none">
                      <View style={styles.gridVLine} />
                      <View style={styles.gridVLine} />
                    </View>
                    <View style={styles.gridColOverlay} pointerEvents="none">
                      <View style={styles.gridHLine} />
                      <View style={styles.gridHLine} />
                    </View>

                    {/* 4 Corner Drag Handles */}
                    {(
                      [
                        { corner: 'tl', touchStyle: styles.touchTL, bracketStyle: styles.bTL },
                        { corner: 'tr', touchStyle: styles.touchTR, bracketStyle: styles.bTR },
                        { corner: 'bl', touchStyle: styles.touchBL, bracketStyle: styles.bBL },
                        { corner: 'br', touchStyle: styles.touchBR, bracketStyle: styles.bBR },
                      ] as const
                    ).map(({ corner, touchStyle, bracketStyle }) => (
                      <View
                        key={corner}
                        onStartShouldSetResponder={() => true}
                        onMoveShouldSetResponder={() => true}
                        onResponderTerminationRequest={() => false}
                        onResponderGrant={startDragSession}
                        onResponderMove={(e) => resizeCropCorner(corner, e)}
                        style={[styles.cornerTouch, touchStyle]}
                      >
                        <View style={[styles.handleBracket, bracketStyle]} />
                      </View>
                    ))}
                  </View>
                </View>
              ) : (
                <ActivityIndicator color="#FF8232" />
              )}
            </View>

            {/* Recalibrate Controls Footer */}
            <View style={styles.bottomBar}>
              <Text
                style={[
                  typography.caption,
                  { color: '#9A9185', textAlign: 'center' },
                ]}
              >
                Drag frame or corners to tighten edges · Tap rotate if sideways
              </Text>

              <View style={styles.aspectRow}>
                {PRESETS.map((id) => {
                  const active = aspectPreset === id;
                  return (
                    <Pressable
                      key={id}
                      accessibilityRole="button"
                      onPress={() => handlePresetChange(id)}
                      style={[
                        styles.aspectPill,
                        { backgroundColor: active ? '#FF8232' : '#1C1C21' },
                      ]}
                    >
                      <Text
                        style={[
                          typography.caption,
                          { color: active ? '#0A0A0B' : '#CFC8BE' },
                        ]}
                      >
                        {SCAN_ASPECT_LABELS[id]}
                      </Text>
                    </Pressable>
                  );
                })}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Reset crop"
                  onPress={() => handlePresetChange(aspectPreset)}
                  style={[styles.aspectPill, { backgroundColor: '#1C1C21' }]}
                >
                  <ArrowCounterClockwise size={14} weight="bold" color="#CFC8BE" />
                </Pressable>
              </View>

              <View style={styles.cropConfirmRow}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    if (recalibratePhoto) {
                      void handlePickGallery();
                    } else {
                      setStep('camera');
                    }
                  }}
                  style={[styles.secondaryPillBtn, { flex: 1, backgroundColor: '#1C1C21' }]}
                >
                  <Text style={[typography.bodyStrong, { color: '#F6F3EF' }]}>
                    {recalibratePhoto ? 'Replace' : 'Retake'}
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  disabled={busy}
                  onPress={() => void handleConfirmCrop()}
                  style={[styles.primaryPillBtn, { flex: 1.4, backgroundColor: '#FF8232' }]}
                >
                  {busy ? (
                    <ActivityIndicator color="#0A0A0B" />
                  ) : (
                    <>
                      <Check size={18} weight="bold" color="#0A0A0B" />
                      <Text style={[typography.bodyStrong, { color: '#0A0A0B' }]}>
                        Use scan
                      </Text>
                    </>
                  )}
                </Pressable>
              </View>
            </View>
          </View>
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0A0A0B',
  },
  topBar: {
    height: 54,
    paddingHorizontal: spacing[4],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topActionBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  errorBanner: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    backgroundColor: '#2E1618',
    alignItems: 'center',
  },
  cameraContainer: {
    flex: 1,
  },
  previewWrap: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
    borderRadius: radius.xl,
    marginHorizontal: spacing[3],
  },
  overlayWrap: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(10, 10, 11, 0.34)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[4],
  },
  guideFrame: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    backgroundColor: 'transparent',
    position: 'relative',
  },
  guideHintPill: {
    paddingHorizontal: spacing[3],
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: 'rgba(10, 10, 11, 0.72)',
  },
  smartScanFloating: {
    position: 'absolute',
    bottom: spacing[4],
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing[4],
    paddingVertical: 8,
    borderRadius: radius.full,
    backgroundColor: 'rgba(18, 18, 20, 0.88)',
  },
  bracket: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderColor: '#FF8232',
  },
  handleBracket: {
    width: 18,
    height: 18,
    borderColor: '#FF8232',
  },
  bTL: {
    top: -1,
    left: -1,
    borderTopWidth: 3.5,
    borderLeftWidth: 3.5,
    borderTopLeftRadius: 10,
  },
  bTR: {
    top: -1,
    right: -1,
    borderTopWidth: 3.5,
    borderRightWidth: 3.5,
    borderTopRightRadius: 10,
  },
  bBL: {
    bottom: -1,
    left: -1,
    borderBottomWidth: 3.5,
    borderLeftWidth: 3.5,
    borderBottomLeftRadius: 10,
  },
  bBR: {
    bottom: -1,
    right: -1,
    borderBottomWidth: 3.5,
    borderRightWidth: 3.5,
    borderBottomRightRadius: 10,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[6],
    gap: spacing[3],
  },
  permActions: {
    gap: spacing[3],
    marginTop: spacing[2],
    width: '100%',
    maxWidth: 260,
  },
  bottomBar: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
    paddingBottom: spacing[4],
    gap: spacing[4],
  },
  aspectRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing[2],
  },
  aspectPill: {
    paddingHorizontal: spacing[3],
    paddingVertical: 7,
    borderRadius: radius.full,
  },
  shutterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[4],
  },
  sideCircleBtn: {
    width: 50,
    height: 50,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideSpacer: {
    width: 50,
    height: 50,
  },
  shutterOuter: {
    width: 74,
    height: 74,
    borderRadius: radius.full,
    borderWidth: 3,
    borderColor: '#FF8232',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  shutterInner: {
    width: '100%',
    height: '100%',
    borderRadius: radius.full,
    backgroundColor: '#F6F3EF',
  },
  cropRoot: {
    flex: 1,
  },
  cropStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  cropRectBox: {
    position: 'absolute',
    borderWidth: 1.5,
    borderColor: '#FF8232',
    backgroundColor: 'rgba(255, 130, 50, 0.06)',
  },
  gridRowOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
  },
  gridVLine: {
    width: StyleSheet.hairlineWidth,
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  gridColOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: 'space-evenly',
  },
  gridHLine: {
    height: StyleSheet.hairlineWidth,
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  cornerTouch: {
    position: 'absolute',
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  touchTL: { top: -12, left: -12 },
  touchTR: { top: -12, right: -12 },
  touchBL: { bottom: -12, left: -12 },
  touchBR: { bottom: -12, right: -12 },
  cropConfirmRow: {
    flexDirection: 'row',
    gap: spacing[3],
  },
  primaryPillBtn: {
    minHeight: 48,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    paddingHorizontal: spacing[4],
  },
  secondaryPillBtn: {
    minHeight: 48,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    paddingHorizontal: spacing[4],
  },
});
