import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { PushPin, Trash } from 'phosphor-react-native';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing, typography } from '@/theme/tokens';

export interface CardMenuAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  tone?: 'default' | 'brand';
  onPress: () => void;
}

interface CardContextMenuProps {
  visible: boolean;
  title: string;
  subtitle: string;
  pinned?: boolean;
  accentColor?: string;
  actions: CardMenuAction[];
  deleteTitle?: string;
  onConfirmDelete?: () => void;
  onClose: () => void;
}

/**
 * Shared floating contextual action menu shown on card press-and-hold.
 * Transitions to a focused centered confirmation dialog for destructive deletion.
 */
export function CardContextMenu(props: CardContextMenuProps) {
  if (!props.visible) return null;
  return <CardContextMenuInner {...props} />;
}

function CardContextMenuInner({
  title,
  subtitle,
  pinned = false,
  accentColor,
  actions,
  deleteTitle,
  onConfirmDelete,
  onClose,
}: CardContextMenuProps) {
  const { colors, elevation } = useTheme();
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        style={[
          styles.backdrop,
          confirmingDelete ? styles.backdropCentered : styles.backdropBottom,
          { backgroundColor: colors.bg.scrim },
        ]}
        onPress={onClose}
      >
        {confirmingDelete && onConfirmDelete ? (
          <View style={styles.dialogWrap} pointerEvents="box-none">
            <Pressable
              onPress={(e) => e.stopPropagation()}
              style={[
                styles.dialogCard,
                {
                  backgroundColor: colors.bg.surfaceElevated,
                  boxShadow: elevation.sheet,
                },
              ]}
            >
              <View
                style={[
                  styles.dangerIconWrap,
                  { backgroundColor: colors.status.dangerBg },
                ]}
              >
                <Trash size={22} weight="regular" color={colors.status.dangerInk} />
              </View>

              <View style={styles.dialogCopy}>
                <Text
                  style={[
                    typography.section,
                    { color: colors.text.primary, textAlign: 'center' },
                  ]}
                >
                  Delete {deleteTitle ?? title}?
                </Text>
                <Text
                  style={[
                    typography.label,
                    { color: colors.text.secondary, textAlign: 'center' },
                  ]}
                >
                  This removes this item from your vault permanently.
                </Text>
              </View>

              <View style={styles.confirmActions}>
                <Pressable
                  accessibilityRole="button"
                  onPress={onClose}
                  style={({ pressed }) => [
                    styles.confirmBtn,
                    {
                      backgroundColor: pressed ? colors.bg.surface : colors.bg.subtle,
                    },
                  ]}
                >
                  <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                    Cancel
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    void Haptics.notificationAsync(
                      Haptics.NotificationFeedbackType.Warning,
                    ).catch(() => {});
                    setConfirmingDelete(false);
                    onConfirmDelete();
                  }}
                  style={({ pressed }) => [
                    styles.confirmBtn,
                    {
                      backgroundColor: colors.status.dangerBg,
                      opacity: pressed ? 0.85 : 1,
                    },
                  ]}
                >
                  <Text style={[typography.bodyStrong, { color: colors.status.dangerInk }]}>
                    Delete
                  </Text>
                </Pressable>
              </View>
            </Pressable>
          </View>
        ) : (
          <View style={styles.anchorWrap} pointerEvents="box-none">
            <Pressable
              onPress={(e) => e.stopPropagation()}
              style={[
                styles.card,
                {
                  backgroundColor: colors.bg.surfaceElevated,
                  boxShadow: elevation.sheet,
                },
              ]}
            >
              <View
                style={[
                  styles.header,
                  { borderBottomColor: colors.border.default },
                ]}
              >
                <View style={{ flex: 1, gap: 2 }}>
                  <View style={styles.titleRow}>
                    <Text
                      numberOfLines={1}
                      style={[typography.bodyStrong, { color: colors.text.primary }]}
                    >
                      {title}
                    </Text>
                    {pinned ? (
                      <PushPin
                        size={13}
                        weight="fill"
                        color={accentColor ?? colors.text.brand}
                      />
                    ) : null}
                  </View>
                  {subtitle ? (
                    <Text
                      numberOfLines={1}
                      style={[typography.caption, { color: colors.text.secondary }]}
                    >
                      {subtitle}
                    </Text>
                  ) : null}
                </View>
              </View>

              <View style={styles.actionList}>
                {actions.map((action, index) => {
                  const isBrand = action.tone === 'brand';
                  return (
                    <Pressable
                      key={action.id}
                      accessibilityRole="button"
                      onPress={() => {
                        void Haptics.selectionAsync().catch(() => {});
                        onClose();
                        action.onPress();
                      }}
                      style={({ pressed }) => [
                        styles.actionRow,
                        index < actions.length - 1
                          ? {
                              borderBottomWidth: StyleSheet.hairlineWidth,
                              borderBottomColor: colors.border.default,
                            }
                          : null,
                        {
                          backgroundColor: pressed ? colors.bg.subtle : 'transparent',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          typography.bodyStrong,
                          {
                            color: isBrand ? colors.text.brand : colors.text.primary,
                            flex: 1,
                          },
                        ]}
                      >
                        {action.label}
                      </Text>
                      <View style={styles.iconWrap}>{action.icon}</View>
                    </Pressable>
                  );
                })}
              </View>

              {onConfirmDelete ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
                      () => {},
                    );
                    setConfirmingDelete(true);
                  }}
                  style={({ pressed }) => [
                    styles.deleteRow,
                    {
                      borderTopColor: colors.border.default,
                      backgroundColor: pressed ? colors.status.dangerBg : 'transparent',
                    },
                  ]}
                >
                  <Text
                    style={[
                      typography.bodyStrong,
                      { color: colors.text.danger, flex: 1 },
                    ]}
                  >
                    Delete
                  </Text>
                  <View style={styles.iconWrap}>
                    <Trash size={19} weight="regular" color={colors.text.danger} />
                  </View>
                </Pressable>
              ) : null}
            </Pressable>
          </View>
        )}
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
  },
  backdropBottom: {
    justifyContent: 'flex-end',
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[12],
  },
  backdropCentered: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing[6],
  },
  anchorWrap: {
    width: '100%',
    maxWidth: 360,
    alignSelf: 'center',
  },
  dialogWrap: {
    width: '100%',
    maxWidth: 320,
    alignSelf: 'center',
  },
  card: {
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  dialogCard: {
    borderRadius: radius.xl,
    padding: spacing[5],
    alignItems: 'center',
    gap: spacing[4],
  },
  dangerIconWrap: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialogCopy: {
    gap: spacing[1],
    alignItems: 'center',
  },
  header: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  actionList: {
    paddingVertical: 2,
  },
  actionRow: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
    gap: spacing[3],
  },
  deleteRow: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
    gap: spacing[3],
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  iconWrap: {
    width: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmActions: {
    width: '100%',
    flexDirection: 'row',
    gap: spacing[3],
    marginTop: spacing[1],
  },
  confirmBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
