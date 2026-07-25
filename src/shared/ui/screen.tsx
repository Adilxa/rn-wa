import { type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Edge = 'top' | 'bottom';

type ScreenProps = {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  edges?: Edge[];
  scrollable?: boolean;
  avoidKeyboard?: boolean;
  testID?: string;
} & Pick<ViewProps, 'onLayout'>;

export function Screen({
  children,
  className = '',
  contentClassName = '',
  edges = ['top'],
  scrollable = false,
  avoidKeyboard = false,
  testID,
  onLayout,
}: ScreenProps) {
  const insets = useSafeAreaInsets();

  const padding = {
    paddingTop: edges.includes('top') ? insets.top : 0,
    paddingBottom: edges.includes('bottom') ? insets.bottom : 0,
  };

  const body = scrollable ? (
    <ScrollView
      className={contentClassName}
      contentContainerClassName="grow"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View className={`flex-1 ${contentClassName}`}>{children}</View>
  );

  const content = avoidKeyboard ? (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}
    >
      {body}
    </KeyboardAvoidingView>
  ) : (
    body
  );

  return (
    <View
      testID={testID}
      onLayout={onLayout}
      style={padding}
      className={`flex-1 bg-background ${className}`}
    >
      {content}
    </View>
  );
}
