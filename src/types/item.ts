export type Item =
    ISwitchItem | INumberItem | IListItem | IEditorItem | IStringItem

interface IBaseItem<T extends string> {
    type: T
    id: string
}

// 开关功能
// Toggle setting.
export interface ISwitchItem extends IBaseItem<'switch'> {
    // item类型
    // Item type.
    type: 'switch'

    // item id, 与GM Key对应, 记录当前功能是否开启
    // The item ID is the GM storage key for the enabled state.
    id: string

    // 功能名
    // Setting name.
    name: string

    // 功能补充介绍，每个string显示为一行
    // Additional help text; display each string on its own line.
    description?: string[]

    // 是否默认启用
    // Whether enabled by default.
    defaultEnable?: boolean

    // 是否无样式
    // Whether the item has no associated style.
    noStyle?: boolean

    // 在html节点注册用attribute名，控制样式是否生效，缺省时默认使用id
    // HTML attribute controlling the style; defaults to the item ID.
    attrName?: string

    // 启用时函数
    // Function to run when enabled.
    enableFn?: () => Promise<void> | void

    // 禁用时函数
    // Function to run when disabled.
    disableFn?: () => Promise<void> | void
    /**
     * 启用时函数运行时机
     * When to run the enable function.
     * document-start: 立即运行
     * Run immediately.
     * document-end: DOMContentLoaded触发
     * Run at DOMContentLoaded.
     * @default 'document-start'
     */
    enableFnRunAt?: 'document-start' | 'document-end'
}

// 数值设定功能
// Numeric setting.
export interface INumberItem extends IBaseItem<'number'> {
    // 功能类型
    // Setting type.
    type: 'number'

    // item id, 与GM key对应，记录当前功能值
    // The item ID is the GM storage key for the current setting.
    id: string

    // 功能名
    // Setting name.
    name: string

    // 功能补充介绍，每个string显示为一行
    // Additional help text; display each string on its own line.
    description?: string[]

    // 最小值
    // Minimum value.
    minValue: number

    // 最大值
    // Maximum value.
    maxValue: number

    // 步进
    // Step size.
    step: number

    // 默认值
    // Default value.
    defaultValue: number

    // 禁用值
    // Value that disables the feature.
    disableValue: number

    // 附加文字，显示在输入框后（如数值单位）
    // Text shown after the input, such as a unit of measurement.
    addonText?: string

    // 是否无样式
    // Whether the item has no associated style.
    noStyle?: boolean

    // 在html节点注册用attribute名，控制样式是否生效，缺省时默认使用id
    // HTML attribute controlling the style; defaults to the item ID.
    attrName?: string

    /**
     * 数值生效/数值变动时触发函数
     * Run when the numeric value is applied or changed.
     * @param value 当前数值
     * Current numeric value.
     */
    fn: (value: number) => Promise<void> | void

    // 数值为禁用值时触发函数
    // Run when the value is set to the disabled value.
    disableFn?: () => Promise<void> | void
}

// 文本设定功能
// Text setting.
export interface IStringItem extends IBaseItem<'string'> {
    // 功能类型
    // Setting type.
    type: 'string'

    // item id, 与GM key对应，记录当前功能值
    // The item ID is the GM storage key for the current setting.
    id: string

    // 功能名
    // Setting name.
    name: string

    // 功能补充介绍，每个string显示为一行
    // Additional help text; display each string on its own line.
    description?: string[]

    // 默认值
    // Default value.
    defaultValue: string

    // 禁用值
    // Value that disables the feature.
    disableValue: string

    // 是否无样式
    // Whether the item has no associated style.
    noStyle?: boolean

    // 在html节点注册用attribute名，控制样式是否生效，缺省时默认使用id
    // HTML attribute controlling the style; defaults to the item ID.
    attrName?: string

    /**
     * 值生效/值变动时触发函数
     * Run when the value is applied or changed.
     * @param value 当前内容
     * Current content.
     */
    fn: (value: string) => Promise<void> | void
}

// 单选功能
// Single-choice setting.
export interface IListItem extends IBaseItem<'list'> {
    // item类型
    // Item type.
    type: 'list'

    // item id, 与GM key对应，GM value为选项id
    // The item ID is the GM storage key for the selected option ID.
    id: string

    // 功能名
    // Setting name.
    name: string

    // 功能补充介绍，每个string显示为一行
    // Additional help text; display each string on its own line.
    description?: string[]

    // 默认值
    // Default value.
    defaultValue: string

    // 禁用值
    // Value that disables the feature.
    disableValue: string

    // 选项列表
    // Available options.
    options: {
        // value 与 GM value 对应
        // The option value corresponds to the stored GM value.
        value: string

        // 选项名
        // Option name.
        name: string

        // 功能
        // Action.
        fn?: () => Promise<void> | void
    }[]
}

// 编辑器功能
// Editor setting.
export interface IEditorItem extends IBaseItem<'editor'> {
    // 功能类型
    // Setting type.
    type: 'editor'

    // item id, 与GM key对应，GM value为编辑器文字内容
    // The item ID is the GM storage key for the editor text.
    id: string

    // 功能名
    // Setting name.
    name: string

    // 功能补充介绍，每个string显示为一行
    // Additional help text; display each string on its own line.
    description?: string[]

    // 编辑器标题
    // Editor title.
    editorTitle: string

    // 编辑器补充介绍
    // Additional editor instructions.
    editorDescription?: string[]

    // 保存时运行函数
    // Function to run when saving.
    saveFn: () => Promise<void> | void
}

// vi: set shiftwidth=4 tabstop=4 expandtab:
