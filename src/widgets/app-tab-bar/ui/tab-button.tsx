import { forwardRef, type ComponentProps } from 'react';
import { Pressable, View, type PressableProps } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useDerivedValue,
  withTiming,
} from 'react-native-reanimated';

import { haptics } from '@/shared/lib';
import { Icon, Text } from '@/shared/ui';

const TRANSITION = { duration: 160, easing: Easing.out(Easing.cubic) } as const;

type TabButtonProps = Omit<PressableProps, 'children'> & {
  icon: ComponentProps<typeof Icon>['as'];
  label: string;
  isFocused?: boolean;
};

export const TabButton = forwardRef<View, TabButtonProps>(function TabButton(
  { icon, label, isFocused = false, onPress, style, ...rest },
  ref,
) {
  const progress = useDerivedValue(() => withTiming(isFocused ? 1 : 0, TRANSITION), [isFocused]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + progress.get() * 0.08 }],
  }));

  return (
    <Pressable
      ref={ref}
      {...rest}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      accessibilityLabel={label}
      onPress={(event) => {
        if (!isFocused) haptics.selection();
        onPress?.(event);
      }}
      style={(state) => [
        typeof style === 'function' ? style(state) : style,
        {
          flex: 1,
          height: '100%',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 4,
        },
      ]}
    >
      <Animated.View style={iconStyle}>
        <Icon
          as={icon}
          className={`h-6 w-6 ${isFocused ? 'text-primary' : 'text-muted-foreground'}`}
        />
      </Animated.View>
      <Text
        maxFontSizeMultiplier={1.2}
        className={`text-xs ${isFocused ? 'font-semibold text-primary' : 'text-muted-foreground'}`}
      >
        {label}
      </Text>
    </Pressable>
  );
});
