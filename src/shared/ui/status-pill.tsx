import { View } from 'react-native';

import { Text } from './gluestack/text';

export type StatusTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

const TONE_TEXT: Record<StatusTone, string> = {
  neutral: 'text-muted-foreground',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-destructive',
  info: 'text-info',
};

const TONE_DOT: Record<StatusTone, string> = {
  neutral: 'bg-muted-foreground',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-destructive',
  info: 'bg-info',
};

type StatusPillProps = {
  label: string;
  tone?: StatusTone;
  testID?: string;
};

export function StatusPill({ label, tone = 'neutral', testID }: StatusPillProps) {
  return (
    <View testID={testID} className="flex-row items-center gap-2 self-start">
      <View className={`h-2 w-2 rounded-full ${TONE_DOT[tone]}`} />
      <Text maxFontSizeMultiplier={1.3} className={`text-sm ${TONE_TEXT[tone]}`}>
        {label}
      </Text>
    </View>
  );
}
