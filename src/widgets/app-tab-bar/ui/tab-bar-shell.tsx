import { forwardRef, type ReactNode } from 'react';
import { View, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const TAB_BAR_HEIGHT = 64;
export const TAB_BAR_GAP = 16;

type TabBarShellProps = ViewProps & {
  children: ReactNode;
};

export const TabBarShell = forwardRef<View, TabBarShellProps>(function TabBarShell(
  { children, style, ...rest },
  ref,
) {
  const insets = useSafeAreaInsets();

  return (
    <View
      ref={ref}
      {...rest}
      style={[
        style,
        {
          position: 'absolute',
          left: 20,
          right: 20,
          bottom: Math.max(insets.bottom, TAB_BAR_GAP),
          height: TAB_BAR_HEIGHT,
          flexDirection: 'row',
          alignItems: 'center',
          borderRadius: TAB_BAR_HEIGHT / 2,
          shadowColor: '#000000',
          shadowOpacity: 0.45,
          shadowRadius: 20,
          shadowOffset: { width: 0, height: 10 },
          elevation: 12,
        },
      ]}
      className="border border-border bg-surface-elevated"
    >
      {children}
    </View>
  );
});
