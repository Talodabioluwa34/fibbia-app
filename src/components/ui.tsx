import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import {
  ArrowLeft,
  Check,
  CheckCircle,
  Copy,
  Eye,
  EyeSlash,
  Info,
  LockSimple,
  User,
  WarningCircle,
} from 'phosphor-react-native';
import { useVaultPreview } from '@/core/state/VaultPreviewStore';
import { getBankInitials } from '@/core/validation/banks';
import { useTheme } from '@/theme/ThemeContext';
import { radius, sizes, spacing, typography } from '@/theme/tokens';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface VaultButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  accessibilityLabel?: string;
}

export function VaultButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  accessibilityLabel,
}: VaultButtonProps) {
  const { colors } = useTheme();
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => {
        const bg =
          variant === 'primary'
            ? pressed
              ? colors.bg.brandPressed
              : colors.bg.brand
            : variant === 'secondary'
              ? pressed
                ? colors.bg.surfaceElevated
                : colors.bg.subtle
              : variant === 'danger'
                ? colors.status.dangerBg
                : pressed
                  ? colors.bg.subtle
                  : 'transparent';

        return [
          styles.buttonBase,
          {
            backgroundColor: bg,
            opacity: isDisabled ? 0.42 : pressed ? 0.96 : 1,
            transform: [{ scale: pressed && !isDisabled ? 0.985 : 1 }],
          },
        ];
      }}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' ? colors.text.onBrand : colors.text.primary}
        />
      ) : (
        <Text
          style={[
            typography.bodyStrong,
            {
              color:
                variant === 'primary'
                  ? colors.text.onBrand
                  : variant === 'ghost'
                    ? colors.text.brand
                    : variant === 'danger'
                      ? colors.text.danger
                      : colors.text.primary,
            },
          ]}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

interface TopHeaderProps {
  title?: string;
  onBack?: () => void;
  rightElement?: React.ReactNode;
}

export function TopHeader({ title, onBack, rightElement }: TopHeaderProps) {
  const { colors } = useTheme();
  const isTabRoot = !onBack && Boolean(title);

  return (
    <View
      style={[
        styles.header,
        isTabRoot && styles.tabHeader,
        { backgroundColor: colors.bg.canvas },
      ]}
    >
      <View style={[styles.headerLeft, isTabRoot && styles.tabHeaderLeft]}>
        {onBack ? (
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={styles.hitTarget48}
          >
            <ArrowLeft size={22} weight="regular" color={colors.text.primary} />
          </Pressable>
        ) : null}
        {title ? (
          <Text
            numberOfLines={1}
            style={[
              isTabRoot ? typography.display : typography.title,
              {
                color: colors.text.primary,
                marginLeft: onBack ? 0 : isTabRoot ? 0 : spacing[3],
                flexShrink: 1,
              },
            ]}
          >
            {title}
          </Text>
        ) : null}
      </View>
      {rightElement ? <View style={styles.headerRight}>{rightElement}</View> : null}
    </View>
  );
}

export function ProfileHeaderButton({
  onPress,
  showBackupDot = false,
}: {
  onPress: () => void;
  showBackupDot?: boolean;
}) {
  const { colors, elevation } = useTheme();
  const { profileName, profileAvatarUri } = useVaultPreview();
  const hasCustomName =
    profileName.trim().length > 0 && profileName.trim() !== 'Personal Vault';
  const initials = hasCustomName ? getBankInitials(profileName) : '';

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Profile and settings"
      style={styles.hitTarget48}
    >
      <View
        style={[
          styles.profileCircle,
          {
            backgroundColor: hasCustomName && !profileAvatarUri
              ? colors.bg.brandSubtle
              : colors.bg.subtle,
            boxShadow: elevation.card,
          },
        ]}
      >
        <View style={styles.profileClip}>
          {profileAvatarUri ? (
            <Image
              source={{ uri: profileAvatarUri }}
              style={styles.profileAvatarImg}
              resizeMode="cover"
            />
          ) : initials ? (
            <Text style={[typography.caption, { color: colors.text.brand }]}>
              {initials}
            </Text>
          ) : (
            <User size={17} weight="bold" color={colors.text.primary} />
          )}
        </View>
        {showBackupDot ? (
          <View
            style={[
              styles.backupDot,
              {
                backgroundColor: colors.bg.brand,
                borderColor: colors.bg.canvas,
              },
            ]}
          />
        ) : null}
      </View>
    </Pressable>
  );
}

export function StepProgress({
  step,
  total = 4,
  caption,
}: {
  step: number;
  total?: number;
  caption?: string;
}) {
  const { colors } = useTheme();
  return (
    <Text style={[typography.caption, { color: colors.text.tertiary }]}>
      {caption ?? `${step} / ${total}`}
    </Text>
  );
}

interface VaultInputProps extends TextInputProps {
  label: string;
  secret?: boolean;
  error?: string | null;
}

export function VaultInput({
  label,
  secret = false,
  error = null,
  style,
  ...rest
}: VaultInputProps) {
  const { colors, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(!secret);

  const borderColor = error
    ? colors.status.dangerInk
    : focused
      ? colors.border.focus
      : 'transparent';

  return (
    <View style={{ gap: spacing[2], width: '100%' }}>
      {label ? (
        <Text style={[typography.label, { color: colors.text.secondary }]}>{label}</Text>
      ) : null}
      <View
        style={[
          styles.inputBox,
          {
            backgroundColor: isLight
              ? colors.bg.subtle
              : focused
                ? colors.bg.surfaceElevated
                : colors.bg.surface,
            borderColor,
            borderWidth: error || focused ? 1.5 : 0,
          },
        ]}
      >
        <TextInput
          {...rest}
          secureTextEntry={secret && !revealed}
          onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
          placeholderTextColor={colors.text.placeholder}
          style={[
            secret ? typography.monoSecret : typography.body,
            {
              flex: 1,
              color: colors.text.primary,
              paddingVertical: spacing[3],
              paddingLeft: spacing[4],
              paddingRight: secret ? spacing[1] : spacing[4],
            },
            style,
          ]}
        />
        {secret ? (
          <Pressable
            onPress={() => setRevealed((prev) => !prev)}
            accessibilityRole="button"
            accessibilityLabel={revealed ? `Hide ${label}` : `Show ${label}`}
            style={styles.hitTarget48}
          >
            {revealed ? (
              <EyeSlash size={20} weight="regular" color={colors.icon.default} />
            ) : (
              <Eye size={20} weight="regular" color={colors.icon.default} />
            )}
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text style={[typography.label, { color: colors.text.danger }]}>{error}</Text>
      ) : null}
    </View>
  );
}

export function ActionPill({
  label,
  copied = false,
  onPress,
}: {
  label: string;
  copied?: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.pill,
        {
          backgroundColor: copied ? colors.status.successBg : colors.bg.subtle,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      {copied ? (
        <Check size={16} weight="bold" color={colors.status.successInk} />
      ) : (
        <Copy size={16} weight="regular" color={colors.icon.default} />
      )}
      <Text
        style={[
          typography.label,
          { color: copied ? colors.status.successInk : colors.text.primary },
        ]}
      >
        {copied ? 'Copied' : label}
      </Text>
    </Pressable>
  );
}

export function ToggleSwitch({
  value,
  onValueChange,
  locked = false,
  accessibilityLabel,
}: {
  value: boolean;
  onValueChange?: (next: boolean) => void;
  locked?: boolean;
  accessibilityLabel: string;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      disabled={locked}
      onPress={() => onValueChange?.(!value)}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled: locked }}
      style={styles.hitTarget48}
    >
      <View
        style={[
          styles.switchTrack,
          {
            backgroundColor: value ? colors.bg.brand : colors.bg.subtle,
            opacity: locked ? 0.72 : 1,
          },
        ]}
      >
        <View
          style={[
            styles.switchThumb,
            {
              backgroundColor: value ? colors.text.onBrand : colors.text.primary,
              transform: [{ translateX: value ? 20 : 0 }],
            },
          ]}
        >
          {locked ? <LockSimple size={12} weight="regular" color={colors.text.primary} /> : null}
        </View>
      </View>
    </Pressable>
  );
}

export function StatusBanner({
  tone,
  message,
  actionLabel,
  onAction,
}: {
  tone: 'warning' | 'success' | 'danger' | 'info';
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { colors } = useTheme();
  const map = {
    warning: {
      bg: colors.status.warningBg,
      ink: colors.status.warningInk,
      Icon: WarningCircle,
    },
    success: {
      bg: colors.status.successBg,
      ink: colors.status.successInk,
      Icon: CheckCircle,
    },
    danger: {
      bg: colors.status.dangerBg,
      ink: colors.status.dangerInk,
      Icon: WarningCircle,
    },
    info: {
      bg: colors.status.infoBg,
      ink: colors.status.infoInk,
      Icon: Info,
    },
  }[tone];

  const IconComp = map.Icon;

  return (
    <View style={[styles.banner, { backgroundColor: map.bg }]}>
      <IconComp size={18} weight="fill" color={map.ink} />
      <Text style={[typography.label, { flex: 1, color: map.ink }]}>{message}</Text>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          accessibilityRole="button"
          style={{ paddingHorizontal: spacing[2], paddingVertical: spacing[1], minHeight: 36, justifyContent: 'center' }}
        >
          <Text style={[typography.label, { color: map.ink }]}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function InlineVerifyStatus({
  status,
  message,
  align = 'left',
}: {
  status: 'idle' | 'verifying' | 'success' | 'error';
  message?: string | null;
  align?: 'left' | 'center';
}) {
  const { colors } = useTheme();
  const isCentered = align === 'center';

  if (status === 'idle') {
    return <View style={styles.verifySlot} />;
  }

  return (
    <View
      accessibilityLiveRegion="polite"
      style={[
        styles.verifySlot,
        { justifyContent: isCentered ? 'center' : 'flex-start' },
      ]}
    >
      {status === 'verifying' ? (
        <ActivityIndicator size="small" color={colors.text.tertiary} />
      ) : null}
      {status === 'success' ? (
        <CheckCircle size={15} weight="fill" color={colors.status.successInk} />
      ) : null}
      {status === 'error' ? (
        <WarningCircle size={15} weight="fill" color={colors.status.dangerInk} />
      ) : null}
      {message ? (
        <Text
          style={[
            typography.label,
            {
              color:
                status === 'success'
                  ? colors.status.successInk
                  : status === 'error'
                    ? colors.text.danger
                    : colors.text.tertiary,
            },
          ]}
        >
          {message}
        </Text>
      ) : null}
    </View>
  );
}

export function CopyToast({
  message,
  secondsLeft,
  onClearNow,
}: {
  message: string | null;
  secondsLeft: number;
  onClearNow: () => void;
}) {
  const { colors, elevation } = useTheme();
  if (!message) return null;

  return (
    <View
      accessibilityLiveRegion="polite"
      style={[
        styles.toast,
        {
          backgroundColor: colors.bg.surfaceElevated,
          boxShadow: elevation.floating,
        },
      ]}
    >
      <CheckCircle size={18} weight="fill" color={colors.status.successInk} />
      <Text style={[typography.caption, { color: colors.text.primary, flexShrink: 1 }]}>
        {message} · {secondsLeft}s
      </Text>
      <Pressable
        onPress={onClearNow}
        accessibilityRole="button"
        accessibilityLabel="Clear clipboard now"
        style={{ paddingHorizontal: spacing[2], minHeight: 36, justifyContent: 'center' }}
      >
        <Text style={[typography.caption, { color: colors.text.brand }]}>Clear</Text>
      </Pressable>
    </View>
  );
}

export function PinSlotRow({
  value,
  error = false,
  onChangeText,
  accessibilityLabel = '6-digit PIN',
}: {
  value: string;
  error?: boolean;
  onChangeText?: (next: string) => void;
  accessibilityLabel?: string;
}) {
  const { colors, resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);

  const slots = (
    <View style={{ flexDirection: 'row', gap: spacing[2], width: '100%' }}>
      {Array.from({ length: 6 }, (_, idx) => {
        const filled = idx < value.length;
        const isCurrent = focused && idx === value.length;
        return (
          <View
            key={idx}
            style={[
              styles.pinBox,
              {
                backgroundColor: isLight
                  ? colors.bg.subtle
                  : isCurrent
                    ? colors.bg.surfaceElevated
                    : colors.bg.surface,
                borderColor: error
                  ? colors.status.warningInk
                  : isCurrent
                    ? colors.border.focus
                    : 'transparent',
                borderWidth: error || isCurrent ? 1.5 : 0,
              },
            ]}
          >
            {filled ? (
              <View
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: radius.full,
                  backgroundColor: error ? colors.status.warningInk : colors.text.primary,
                }}
              />
            ) : null}
          </View>
        );
      })}
    </View>
  );

  if (!onChangeText) {
    return slots;
  }

  return (
    <Pressable
      onPress={() => inputRef.current?.focus()}
      accessibilityLabel={accessibilityLabel}
      style={{ position: 'relative', width: '100%' }}
    >
      {slots}
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={(next) => onChangeText(next.replace(/\D/g, '').slice(0, 6))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        keyboardType="number-pad"
        maxLength={6}
        caretHidden
        contextMenuHidden
        accessibilityLabel={accessibilityLabel}
        style={styles.hiddenPinInput}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  buttonBase: {
    minHeight: sizes.button,
    width: '100%',
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[5],
  },
  header: {
    minHeight: sizes.rowMin,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingRight: spacing[3],
  },
  tabHeader: {
    minHeight: 62,
    paddingTop: spacing[2],
    paddingBottom: spacing[1],
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingLeft: spacing[1],
  },
  tabHeaderLeft: {
    paddingLeft: spacing[4],
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileCircle: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  profileClip: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  profileAvatarImg: {
    width: 34,
    height: 34,
  },
  verifySlot: {
    minHeight: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  backupDot: {
    position: 'absolute',
    top: -1,
    right: -1,
    width: 9,
    height: 9,
    borderRadius: radius.full,
    borderWidth: 1.5,
  },
  hitTarget48: {
    minWidth: sizes.touchMin,
    minHeight: sizes.touchMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputBox: {
    minHeight: 50,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
  },
  pill: {
    minHeight: 40,
    borderRadius: radius.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    paddingHorizontal: spacing[3],
  },
  switchTrack: {
    width: 50,
    height: 30,
    borderRadius: radius.full,
    padding: 3,
    justifyContent: 'center',
  },
  switchThumb: {
    width: 24,
    height: 24,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  banner: {
    width: '100%',
    borderRadius: radius.md,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  toast: {
    borderRadius: radius.full,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  pinBox: {
    flex: 1,
    height: 48,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hiddenPinInput: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    opacity: 0.015,
  },
});
