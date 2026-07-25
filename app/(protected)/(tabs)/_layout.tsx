import { TabList, TabSlot, TabTrigger, Tabs } from 'expo-router/ui';

import { ChartIcon, MegaphoneIcon, UserIcon } from '@/shared/ui';
import { TabBarShell, TabButton } from '@/widgets/app-tab-bar';

export default function TabsLayout() {
  return (
    <Tabs>
      <TabSlot />
      <TabList asChild>
        <TabBarShell>
          <TabTrigger name="campaigns" href="/" asChild>
            <TabButton icon={MegaphoneIcon} label="Рассылки" />
          </TabTrigger>
          <TabTrigger name="analytics" href="/analytics" asChild>
            <TabButton icon={ChartIcon} label="Аналитика" />
          </TabTrigger>
          <TabTrigger name="profile" href="/profile" asChild>
            <TabButton icon={UserIcon} label="Профиль" />
          </TabTrigger>
        </TabBarShell>
      </TabList>
    </Tabs>
  );
}
