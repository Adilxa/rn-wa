import { useEffect, useRef } from 'react';
import { Platform, Pressable, TextInput, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { haptics } from '../lib/haptics';

import { Text } from './gluestack/text';

type OtpFieldProps = {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  hasError?: boolean;
  editable?: boolean;
  autoFocus?: boolean;
  testID?: string;
};

export function OtpField({
  value,
  onChange,
  length = 6,
  hasError = false,
  editable = true,
  autoFocus = true,
  testID = 'otp-field',
}: OtpFieldProps) {
  const inputRef = useRef<TextInput>(null);
  const shake = useSharedValue(0);

  useEffect(() => {
    if (!hasError) return;
    haptics.error();
    shake.set(
      withSequence(
        withTiming(-10, { duration: 50 }),
        withTiming(10, { duration: 50 }),
        withTiming(-6, { duration: 50 }),
        withTiming(0, { duration: 50 }),
      ),
    );
  }, [hasError, shake]);

  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shake.get() }],
  }));

  const cells = Array.from({ length }, (_, index) => value[index] ?? '');
  const activeIndex = Math.min(value.length, length - 1);

  return (
    <Animated.View style={shakeStyle}>
      <Pressable
        accessibilityRole="none"
        onPress={() => inputRef.current?.focus()}
        className="flex-row justify-between gap-2"
      >
        {cells.map((char, index) => {
          const isActive = editable && index === activeIndex;
          const borderClass = hasError
            ? 'border-destructive'
            : isActive
              ? 'border-primary'
              : 'border-transparent';

          return (
            <View
              key={index}
              className={`h-14 flex-1 items-center justify-center rounded-2xl border-2 bg-card ${borderClass}`}
            >
              <Text maxFontSizeMultiplier={1.2} className="text-2xl font-semibold text-foreground">
                {char}
              </Text>
            </View>
          );
        })}
      </Pressable>

      <TextInput
        ref={inputRef}
        testID={testID}
        value={value}
        onChangeText={(next) => onChange(next.replace(/\D/g, '').slice(0, length))}
        keyboardType="number-pad"
        inputMode="numeric"
        editable={editable}
        autoFocus={autoFocus}
        maxLength={length}
        textContentType="oneTimeCode"
        autoComplete={Platform.OS === 'android' ? 'sms-otp' : 'one-time-code'}
        caretHidden
        className="absolute h-full w-full opacity-0"
      />
    </Animated.View>
  );
}
