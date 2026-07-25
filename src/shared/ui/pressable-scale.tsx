import { type ReactNode } from 'react';
import { Pressable, type PressableProps } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { haptics } from '../lib/haptics';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const PRESS_IN = { duration: 90, easing: Easing.out(Easing.quad) } as const;
const PRESS_OUT = { duration: 140, easing: Easing.out(Easing.quad) } as const;

type PressableScaleProps = Omit<PressableProps, 'children' | 'style'> & {
  children: ReactNode;
  className?: string;
  scaleTo?: number;
  hapticFeedback?: 'none' | 'selection' | 'light' | 'medium';
};

export function PressableScale({
  children,
  className,
  scaleTo = 0.98,
  hapticFeedback = 'light',
  onPressIn,
  onPressOut,
  disabled,
  ...rest
}: PressableScaleProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  return (
    <AnimatedPressable
      {...rest}
      disabled={disabled}
      className={className}
      style={animatedStyle}
      hitSlop={rest.hitSlop ?? 8}
      onPressIn={(event) => {
        scale.set(withTiming(scaleTo, PRESS_IN));
        if (hapticFeedback !== 'none' && !disabled) {
          haptics[hapticFeedback]();
        }
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        scale.set(withTiming(1, PRESS_OUT));
        onPressOut?.(event);
      }}
    >
      {children}
    </AnimatedPressable>
  );
}
