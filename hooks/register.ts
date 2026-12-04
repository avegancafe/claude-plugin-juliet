import type { Register } from 'claude-code'

import { register as bamboo } from './bamboo'
import { register as transparentPanes } from './transparent-panes'

// A plugin loads one hooks module, so this one registers each of the mods.
export const register: Register = (on, options) => {
  bamboo(on, options)
  transparentPanes(on, options)
}
