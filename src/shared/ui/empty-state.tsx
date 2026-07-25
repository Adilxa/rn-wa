import { type ComponentProps } from 'react';
import { View } from 'react-native';

import { Button, ButtonText } from './gluestack/button';
import { Icon } from './gluestack/icon';
import { Text } from './gluestack/text';

type EmptyStateProps = {
  icon: ComponentProps<typeof Icon>['as'];
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  testID?: string;
};

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  testID,
}: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center gap-4 px-8 py-20" testID={testID}>
      <Icon as={icon} className="h-8 w-8 text-muted-foreground" />
      <Text className="text-center text-xl font-semibold text-foreground">{title}</Text>
      {description ? (
        <Text className="text-center text-base text-muted-foreground">{description}</Text>
      ) : null}
      {actionLabel && onAction ? (
        <Button
          variant="outline"
          size="lg"
          onPress={onAction}
          className="mt-2 h-12 rounded-2xl border-0 bg-card"
        >
          <ButtonText className="text-base text-foreground">{actionLabel}</ButtonText>
        </Button>
      ) : null}
    </View>
  );
}
