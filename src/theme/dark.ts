import type { Theme } from './types';
import { darkPalette } from './colors';
import {
  spacing,
  borderRadius,
  typography,
  layout,
  createShadows,
} from './tokens';

export const darkTheme: Theme = {
  colors: darkPalette,
  spacing,
  borderRadius,
  typography,
  shadows: createShadows('#000000', {
    smOpacity: 0.2,
    mdOpacity: 0.3,
    lgOpacity: 0.4,
  }),
  layout,
  isDark: true,
};
