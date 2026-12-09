import type { Emits as UCalendarEmits, Props as UCalendarProps } from './UCalendar.vue';
import type { UiloComponentDefault } from '@uilo/kit-config';

declare module '@uilo/kit-config' {
  interface UiloComponentDefaults {
    UCalendar?: UiloComponentDefault<UCalendarProps, UCalendarEmits, object>;
  }
}
