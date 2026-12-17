import '../../../../commons/tokens/src/styles/tokens.css';
import { createApp } from 'vue';

import BasicDemo from '../../examples/BasicDemo.vue';
import CellSlotDemo from '../../examples/CellSlotDemo.vue';
import ControlledDemo from '../../examples/ControlledDemo.vue';
import DisabledDemo from '../../examples/DisabledDemo.vue';
import RangeDemo from '../../examples/RangeDemo.vue';
import StatesDemo from '../../examples/StatesDemo.vue';

import CoverageDemo from './CoverageDemo.vue';

const demos = {
  basic: BasicDemo,
  range: RangeDemo,
  disabled: DisabledDemo,
  states: StatesDemo,
  controlled: ControlledDemo,
  cell: CellSlotDemo,
  coverage: CoverageDemo,
} as const;

const key = new URLSearchParams(window.location.search).get('demo') ?? 'basic';
const component = demos[key as keyof typeof demos] ?? BasicDemo;

createApp(component).mount('#app');
