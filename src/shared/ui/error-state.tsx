import { View } from 'react-native';

import { ApiError } from '../api/api-error';

import { Button, ButtonText } from './gluestack/button';
import { Text } from './gluestack/text';

type ErrorStateProps = {
  error: unknown;
  onRetry?: () => void;
  testID?: string;
};

export function ErrorState({ error, onRetry, testID }: ErrorStateProps) {
  const apiError = ApiError.from(error);

  return (
    <View className="flex-1 items-center justify-center gap-4 px-8 py-20" testID={testID}>
      <Text className="text-center text-xl font-semibold text-foreground">Ошибка</Text>
      <Text className="text-center text-base text-muted-foreground">{apiError.message}</Text>
      {onRetry ? (
        <Button
          variant="outline"
          size="lg"
          onPress={onRetry}
          className="mt-2 h-12 rounded-2xl border-0 bg-card"
        >
          <ButtonText className="text-base text-foreground">Повторить</ButtonText>
        </Button>
      ) : null}
    </View>
  );
}
