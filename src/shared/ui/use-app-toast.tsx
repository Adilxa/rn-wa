import { useCallback } from 'react';

import { Toast, ToastDescription, ToastTitle, useToast } from './gluestack/toast';

type ToastTone = 'success' | 'error' | 'info';

const ACCENT: Record<ToastTone, string> = {
  success: 'border-l-4 border-l-success',
  error: 'border-l-4 border-l-destructive',
  info: 'border-l-4 border-l-info',
};

export function useAppToast() {
  const toast = useToast();

  return useCallback(
    (tone: ToastTone, title: string, description?: string) => {
      toast.show({
        placement: 'top',
        duration: tone === 'error' ? 5000 : 3000,
        render: ({ id }: { id: string }) => (
          <Toast nativeID={`toast-${id}`} action="muted" variant="solid" className={ACCENT[tone]}>
            <ToastTitle className="text-sm font-semibold text-popover-foreground">
              {title}
            </ToastTitle>
            {description ? (
              <ToastDescription className="text-xs text-muted-foreground">
                {description}
              </ToastDescription>
            ) : null}
          </Toast>
        ),
      });
    },
    [toast],
  );
}
