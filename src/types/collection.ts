import { Item } from './item'

export type Group = {
    // group name
    name: string

    // default unfold
    fold?: boolean

    // item list
    items: Item[]
}

export type Rule = {
    // 名称
    // Name.
    name: string

    // groups
    groups: Group[]

    // 附加样式
    // Additional styles.
    style?: HTMLStyleElement

    // 特殊规则
    // Special rules.
    isSpecial?: boolean

    // 检测当前是否生效
    // Check whether the setting is active.
    checkFn: () => boolean
}

export type Filter = {
    // 名称
    // Name.
    name: string

    // item groups
    groups: Group[]

    // 入口函数
    // Entry point.
    entry: () => Promise<void> | void

    // 检测当前是否生效
    // Check whether the setting is active.
    checkFn: () => boolean
}

// vi: set shiftwidth=4 tabstop=4 expandtab:
