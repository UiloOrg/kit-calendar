import { defineUiloConfig } from '@uilo/config/docs';
import { component } from '@uilo/config/rules';

export default defineUiloConfig({
  rules: component,
  docs: {
    package: {
      kind: 'component',
      name: 'UCalendar',
      slug: 'calendar',
      siteId: 'kit',
      sitePath: 'components/calendar',
      category: { 'zh-CN': '表单', 'en-US': 'Form' },
      since: '0.1.0',
      examplesOrder: [
        'BasicDemo',
        'RangeDemo',
        'DisabledDemo',
        'StatesDemo',
        'ControlledDemo',
        'CellSlotDemo',
      ],
      readmeBanner: {
        light: './assets/uilo-kit-lockup.svg',
        dark: './assets/uilo-kit-lockup-dark.svg',
        alt: 'Uilo Kit',
        width: 168,
      },
    },
  },
});
