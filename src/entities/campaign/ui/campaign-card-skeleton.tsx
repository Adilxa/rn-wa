import { View } from 'react-native';

import { Skeleton } from '@/shared/ui';

export function CampaignCardSkeleton({ testID }: { testID?: string }) {
  return (
    <View testID={testID} className="gap-2 rounded-2xl bg-card px-4 py-3.5">
      <Skeleton className="h-5 w-2/3 rounded-lg" />
      <Skeleton className="h-4 w-1/2 rounded-lg" />
    </View>
  );
}
