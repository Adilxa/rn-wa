import { View } from 'react-native';

import { Spinner } from '@/shared/ui';

export function SessionSplash() {
  return (
    <View testID="session-splash" className="flex-1 items-center justify-center bg-background">
      <Spinner size="large" className="text-primary" />
    </View>
  );
}
