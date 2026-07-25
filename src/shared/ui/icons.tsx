import { Path } from 'react-native-svg';

import { createIcon } from './gluestack/icon';

const stroke = {
  strokeWidth: '2',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

export const MegaphoneIcon = createIcon({
  viewBox: '0 0 24 24',
  path: (
    <>
      <Path d="m3 11 18-5v12L3 14v-3z" {...stroke} />
      <Path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" {...stroke} />
    </>
  ),
});

export const ChartIcon = createIcon({
  viewBox: '0 0 24 24',
  path: (
    <>
      <Path d="M3 3v18h18" {...stroke} />
      <Path d="M18 17V9" {...stroke} />
      <Path d="M13 17V5" {...stroke} />
      <Path d="M8 17v-3" {...stroke} />
    </>
  ),
});

export const UserIcon = createIcon({
  viewBox: '0 0 24 24',
  path: (
    <>
      <Path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" {...stroke} />
      <Path d="M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z" {...stroke} />
    </>
  ),
});

export const ShieldIcon = createIcon({
  viewBox: '0 0 24 24',
  path: (
    <>
      <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" {...stroke} />
      <Path d="m9 12 2 2 4-4" {...stroke} />
    </>
  ),
});

export const InboxIcon = createIcon({
  viewBox: '0 0 24 24',
  path: (
    <>
      <Path d="M22 12h-6l-2 3h-4l-2-3H2" {...stroke} />
      <Path
        d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"
        {...stroke}
      />
    </>
  ),
});

export const SendIcon = createIcon({
  viewBox: '0 0 24 24',
  path: <Path d="m22 2-7 20-4-9-9-4 20-7z" {...stroke} />,
});

export const ChevronForwardIcon = createIcon({
  viewBox: '0 0 24 24',
  path: <Path d="m9 18 6-6-6-6" {...stroke} />,
});
