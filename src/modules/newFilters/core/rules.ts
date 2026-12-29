// 一次检测只向规则暴露实体字段，读不到的值统一为 undefined。
export type ReadField<T> = <K extends keyof T>(key: K) => T[K] | undefined

export interface Rule<T> {
    enabled: boolean
    test: (read: ReadField<T>) => boolean
}

export interface RuleSet<T> {
    black: Rule<T>[]
    white: Rule<T>[]
    forceBlack?: Rule<T>[]
}

export function defineRule<T>() {
    return <K extends keyof T, M extends { match: (value: T[K]) => boolean }>(field: K, matcher: M) => ({
        enabled: false,
        matcher,
        test(read: ReadField<T>) {
            const value = read(field)
            return value !== undefined && matcher.match(value)
        },
    })
}

// 每批只筛一次已启用规则。强黑不受白名单影响。
export function activeRules<T>(rules: RuleSet<T>) {
    const enabled = (rule: Rule<T>) => rule.enabled
    const black = rules.black.filter(enabled)
    const white = rules.white.filter(enabled)
    const forceBlack = rules.forceBlack?.filter(enabled) ?? []
    const exempt = (read: ReadField<T>) => white.some((rule) => rule.test(read))
    return {
        hasBlack: black.length + forceBlack.length > 0,
        hasWhite: white.length > 0,
        exempt,
        hide(read: ReadField<T>) {
            return (
                forceBlack.some((rule) => rule.test(read)) || (black.some((rule) => rule.test(read)) && !exempt(read))
            )
        },
    }
}
