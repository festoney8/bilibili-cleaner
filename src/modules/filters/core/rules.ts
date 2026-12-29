/**
 * 读取当前元素的一个字段，无法读取时返回 `undefined`。
 *
 * @remarks
 * 每次调用根据字段名推断 `K`，返回值随之限定为 `T[K] | undefined`。
 * 例如，当 `title` 是字符串字段时，`read('title')` 的类型为 `string | undefined`。
 *
 * @typeParam T - 过滤对象的字段类型。
 */
export type ReadField<T> = <K extends keyof T>(key: K) => T[K] | undefined

/** 单条规则。引擎先按 `enabled` 筛选，再调用 `test` 判断是否命中。 */
export interface Rule<T> {
    enabled: boolean
    test: (read: ReadField<T>) => boolean
}

/** 按命中效果分组的规则。每组内任一已启用的规则命中即视为该组命中。 */
export interface RuleSet<T> {
    /** 普通黑名单，命中后仍需检查白名单。 */
    black: Rule<T>[]
    /** 白名单，只豁免普通黑名单。 */
    white: Rule<T>[]
    /** 强制黑名单，命中后直接判定为隐藏。 */
    forceBlack?: Rule<T>[]
}

/**
 * 为指定的过滤对象创建规则工厂。
 *
 * @remarks
 * 外层调用固定字段类型 `T`，内层调用从字段名推断 `K`。
 * `M` 要求匹配器的 `match` 能接收 `T[K]`，同时保留具体匹配器的配置方法。
 *
 * @typeParam T - 过滤对象的字段类型。
 * @returns 将字段与匹配器绑定的函数。新规则默认禁用，字段值为 `undefined` 时不会命中。
 */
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

/**
 * 为当前批次筛选一次已启用的规则。
 *
 * @returns 包含名单启用状态、白名单判断函数 `exempt` 和隐藏判断函数 `hide` 的对象。
 * 其中 `hasBlack` 同时考虑普通黑名单和强制黑名单。
 */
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
