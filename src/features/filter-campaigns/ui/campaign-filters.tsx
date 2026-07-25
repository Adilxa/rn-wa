import { ScrollView, View } from 'react-native';

import { type CampaignFilter } from '@/entities/campaign';
import { haptics } from '@/shared/lib';
import { Icon, Input, InputField, InputSlot, PressableScale, SearchIcon, Text } from '@/shared/ui';

const FILTERS: { value: CampaignFilter; label: string }[] = [
  { value: 'all', label: 'Все' },
  { value: 'active', label: 'Активные' },
  { value: 'completed', label: 'Завершённые' },
  { value: 'archived', label: 'Архив' },
];

type CampaignFiltersProps = {
  filter: CampaignFilter;
  onFilterChange: (filter: CampaignFilter) => void;
  search: string;
  onSearchChange: (search: string) => void;
};

export function CampaignFilters({
  filter,
  onFilterChange,
  search,
  onSearchChange,
}: CampaignFiltersProps) {
  return (
    <View className="gap-4">
      <Input className="h-12 rounded-2xl border-0 bg-card px-4 dark:bg-card">
        <InputSlot>
          <Icon as={SearchIcon} className="h-5 w-5 text-muted-foreground" />
        </InputSlot>
        <InputField
          testID="campaign-search"
          value={search}
          onChangeText={onSearchChange}
          placeholder="Поиск"
          autoCorrect={false}
          returnKeyType="search"
          className="text-base text-foreground"
        />
      </Input>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2 pr-6"
      >
        {FILTERS.map((item) => {
          const isActive = item.value === filter;
          return (
            <PressableScale
              key={item.value}
              testID={`campaign-filter-${item.value}`}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              hapticFeedback="none"
              scaleTo={0.95}
              onPress={() => {
                haptics.selection();
                onFilterChange(item.value);
              }}
              className={`rounded-full px-4 py-2.5 ${isActive ? 'bg-primary' : 'bg-card'}`}
            >
              <Text
                maxFontSizeMultiplier={1.2}
                className={`text-base ${
                  isActive ? 'font-semibold text-primary-foreground' : 'text-muted-foreground'
                }`}
              >
                {item.label}
              </Text>
            </PressableScale>
          );
        })}
      </ScrollView>
    </View>
  );
}
