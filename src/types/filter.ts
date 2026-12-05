import type {
    BooleanFilter,
    KeywordFilter,
    NumberMaxFilter,
    NumberMinFilter,
    StringFilter,
} from '@src/modules/filters/core/subFilters'

export type SelectorResult = string | boolean | number | undefined
export type SubFilterType =
    | BooleanFilter
    | StringFilter
    | KeywordFilter
    | NumberMinFilter
    | NumberMaxFilter
export type SelectorFn = (el: HTMLElement) => SelectorResult
export type SubFilterPair = [SubFilterType, SelectorFn]

// 子过滤器
// Subfilter.
export interface ISubFilter {
    isEnable: boolean

    enable(): void

    disable(): void

    // 新增一条过滤规则
    // Add a filtering rule.
    addParam?(value: string): void

    // 批量修改过滤规则
    // Update filtering rules in bulk.
    setParam?(value: string[] | number): void

    // 检测元素
    // Check an element.
    check(el: HTMLElement, selectorFn: SelectorFn): Promise<void>
}

// 主过滤器
// Main filter.
export interface IMainFilter {
    /**
     * 被观测元素，target内出现变化时触发check
     * Observed element; changes inside the target trigger a check.
     */
    target: HTMLElement | undefined

    /**
     * 初始化，与constructor功能相同，更新子过滤器的值
     * Initialize the filter and update subfilter values, as a constructor
     * would.
     * MainFilter不在constructor中初始化，方便在特定页面控制过滤器
     * Initialize the main filter outside its constructor so individual pages
     * can control it.
     */
    init(): void

    /**
     * 等待target出现，并开始监听，内容变化时触发检测
     * Wait for the target, then observe changes and run checks.
     */
    observe(): void

    /**
     * 提取target内元素列表，用子过滤器检测元素
     * Extract elements from the target and run subfilters on them.
     * @param mode full: 全量检测 incr: 增量检测
     * Use full for a complete scan or incr for an incremental scan.
     */
    check(mode?: 'full' | 'incr'): void | Promise<void>
}

// 右键菜单项
// Context menu entry.
export type FilterContextMenu = {
    /**
     * 功能名
     * Setting name.
     */
    name: string
    subject?: string

    /**
     * 功能回调
     * Action callback.
     */
    fn: () => Promise<void> | void
}

/**
 * 右键单击target检测函数
 * Determine whether a context-click target matches.
 * target: 右键命中的target
 * Element hit by the context click.
 */
export type ContextMenuTargetHandler = (
    target: HTMLElement,
) => FilterContextMenu[]

// vi: set shiftwidth=4 tabstop=4 expandtab:
