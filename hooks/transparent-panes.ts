import type { Register } from 'claude-code'

// Juliet's terminal already has the background it wants. A pane opened with
// no `backgroundColor` gets Claude Code's panel color instead, so ask for
// "transparent": the surface paints nothing and the terminal shows through.
// A pane that picks its own color keeps it.
export const register: Register = (on, options) => {
  on('ui.open', (_$, e, next) => {
    if (options.transparentPanes === false || e.backgroundColor !== undefined) return next(e)

    // A surface that refuses the rewrite still opens the pane as asked.
    return next({ ...e, backgroundColor: 'transparent' }).catch(() => next(e))
  })
}
