import type { Theme } from './types';
import { lightPalette } from './colors';
import {
  spacing,
  borderRadius,
  typography,
  layout,
  createShadows,
} from './tokens';

export const lightTheme: Theme = {
  colors: lightPalette,
  spacing,
  borderRadius,
  typography,
  shadows: createShadows('#000000', {
    smOpacity: 0.06,
    mdOpacity: 0.1,
    lgOpacity: 0.14,
  }),
  layout,
  isDark: false,
};
