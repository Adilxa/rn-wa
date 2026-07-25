import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, withTiming } from 'react-native-reanimated';

import { ROLE_LABELS, ROLES, type Role } from '@/entities/session';
import { haptics } from '@/shared/lib';
import { Text } from '@/shared/ui';

type RolePickerProps = {
  value: Role;
  onChange: (role: Role) => void;
  disabled?: boolean;
  testID?: string;
};

const PADDING = 4;

export function RolePicker({
  value,
  onChange,
  disabled = false,
  testID = 'role-picker',
}: RolePickerProps) {
  const [trackWidth, setTrackWidth] = useState(0);
  const index = Math.max(0, ROLES.indexOf(value));
  const segmentWidth = trackWidth > 0 ? (trackWidth - PADDING * 2) / ROLES.length : 0;

  const indicatorStyle = useAnimatedStyle(() => ({
    width: segmentWidth,
    transform: [
      {
        translateX: withTiming(index * segmentWidth, {
          duration: 200,
          easing: Easing.out(Easing.cubic),
        }),
      },
    ],
  }));

  return (
    <View
      testID={testID}
      onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
      style={{ padding: PADDING }}
      className="h-14 flex-row rounded-2xl bg-card"
    >
      {segmentWidth > 0 ? (
        <Animated.View
          style={indicatorStyle}
          className="absolute bottom-1 left-1 top-1 rounded-xl bg-secondary"
        />
      ) : null}

      {ROLES.map((role) => {
        const isActive = role === value;
        return (
          <Pressable
            key={role}
            testID={`role-option-${role}`}
            accessibilityRole="radio"
            accessibilityState={{ selected: isActive, disabled }}
            disabled={disabled}
            onPress={() => {
              haptics.selection();
              onChange(role);
            }}
            className="flex-1 items-center justify-center"
          >
            <Text
              maxFontSizeMultiplier={1.2}
              className={`text-base ${isActive ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}
            >
              {ROLE_LABELS[role]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
