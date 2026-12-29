import { IEditorItem, INumberItem, ISwitchItem } from '@/types/item'
import { GM_getValue } from '$'

export type FilterKeys = { statusKey: string; valueKey: string }

export type SwitchKey = Pick<FilterKeys, 'statusKey'>
export type ValueKey = Pick<FilterKeys, 'valueKey'>

// 面板在模块加载时创建，仅在对应页面的 entry 中读取 GM 参数。
// 开关和数字控件先回调后写入 GM，编辑器保存时则已写入 GM。
export function createPanel(refresh: () => void) {
    const initializers: (() => void)[] = []
    function toggle(
        { statusKey }: SwitchKey,
        rule: { enabled: boolean },
        options: Pick<ISwitchItem, 'name' | 'description' | 'defaultEnable'>,
        onChange?: (enabled: boolean) => void,
    ): ISwitchItem {
        function set(enabled: boolean) {
            rule.enabled = enabled
            onChange?.(enabled)
            refresh()
        }
        return {
            type: 'switch',
            id: statusKey,
            noStyle: true,
            ...options,
            enableFn: () => set(true),
            disableFn: () => set(false),
        }
    }

    function editor(
        { valueKey }: ValueKey,
        rule: { matcher: { setParam(values: string[]): void } },
        options: Omit<IEditorItem, 'type' | 'id' | 'saveFn'>,
    ): IEditorItem {
        const load = () => rule.matcher.setParam(GM_getValue<string[]>(valueKey, []))
        initializers.push(load)
        return {
            type: 'editor',
            id: valueKey,
            ...options,
            saveFn: () => {
                load()
                refresh()
            },
        }
    }

    function numeric(
        { valueKey }: ValueKey,
        set: (value: number) => void,
        options: Omit<INumberItem, 'type' | 'id' | 'noStyle' | 'fn' | 'disableFn'>,
        initial = 0,
        disable?: () => void,
    ): INumberItem {
        initializers.push(() => set(GM_getValue(valueKey, initial)))
        return {
            type: 'number',
            id: valueKey,
            noStyle: true,
            ...options,
            fn: (value) => {
                set(value)
                refresh()
            },
            ...(disable && {
                disableFn: () => {
                    disable()
                    refresh()
                },
            }),
        }
    }
    return { toggle, editor, numeric, init: () => initializers.forEach((load) => load()) }
}
