/** 执行第一个条件成立的策略。 */
export function exeStrategyActions(actions: readonly (readonly [boolean, () => void])[]) {
  actions.some(([flag, action]) => {
    if (flag) action()
    return flag
  })
}
