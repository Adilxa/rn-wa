import { type ReactNode, useCallback } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { haptics } from '@/shared/lib';
import { Icon, Text, TrashIcon } from '@/shared/ui';

const ACTION_WIDTH = 96;
const TRIGGER_RATIO = 0.32;
const RETURN = { duration: 200, easing: Easing.out(Easing.cubic) } as const;

type SwipeToArchiveProps = {
  children: ReactNode;
  onArchive: () => void;
  enabled?: boolean;
  testID?: string;
};

export function SwipeToArchive({
  children,
  onArchive,
  enabled = true,
  testID,
}: SwipeToArchiveProps) {
  const { width } = useWindowDimensions();
  const translateX = useSharedValue(0);
  const hasCrossedThreshold = useSharedValue(false);

  const triggerDistance = Math.max(ACTION_WIDTH, width * TRIGGER_RATIO);

  const notifyThreshold = useCallback(() => {
    haptics.medium();
  }, []);

  const commit = useCallback(() => {
    onArchive();
  }, [onArchive]);

  const pan = Gesture.Pan()
    .enabled(enabled)
    .activeOffsetX([-16, 16])
    .failOffsetY([-12, 12])
    .onUpdate((event) => {
      const next = Math.min(0, event.translationX);
      translateX.value =
        next < -triggerDistance ? -triggerDistance + (next + triggerDistance) * 0.25 : next;

      const crossed = Math.abs(translateX.value) >= triggerDistance;
      if (crossed !== hasCrossedThreshold.value) {
        hasCrossedThreshold.value = crossed;
        if (crossed) {
          runOnJS(notifyThreshold)();
        }
      }
    })
    .onEnd(() => {
      if (Math.abs(translateX.value) >= triggerDistance) {
        translateX.value = withTiming(-width, { duration: 220 }, (finished) => {
          if (finished) {
            runOnJS(commit)();
          }
        });
        return;
      }
      hasCrossedThreshold.value = false;
      translateX.value = withTiming(0, RETURN);
    });

  const contentStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const actionStyle = useAnimatedStyle(() => {
    const progress = interpolate(
      Math.abs(translateX.value),
      [0, triggerDistance],
      [0, 1],
      Extrapolation.CLAMP,
    );
    return {
      opacity: progress,
      transform: [{ scale: 0.7 + progress * 0.3 }],
    };
  });

  return (
    <View testID={testID} className="overflow-hidden rounded-2xl">
      <View className="absolute inset-0 items-end justify-center rounded-2xl bg-destructive/15 pr-6">
        <Animated.View style={actionStyle} className="items-center gap-1">
          <Icon as={TrashIcon} className="h-5 w-5 text-destructive" />
          <Text className="text-[11px] font-medium text-destructive">В архив</Text>
        </Animated.View>
      </View>

      <GestureDetector gesture={pan}>
        <Animated.View style={contentStyle}>{children}</Animated.View>
      </GestureDetector>
    </View>
  );
}
