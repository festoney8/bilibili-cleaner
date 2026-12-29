import config from '@/config'
import { logger } from '@/utils/logger'
import { hideEle, showEle } from '@/utils/tool'
import { activeRules, ReadField, RuleSet } from './rules'

/** 收集模式。全量检查使用 `full`，增量检查使用 `incr` */
export type Mode = 'full' | 'incr'

/**
 * 按字段名映射 DOM 提取函数。页面只需提供能读取的字段
 *
 * @remarks
 * 每个键 `K` 对应的函数返回 `T[K]` 或 `undefined`
 * 计算派生字段时可通过 `read` 读取同一元素的其他字段，复用已缓存的值
 *
 * @typeParam T - 过滤对象的字段类型，例如 `Video`
 */
export type Selectors<T> = {
    [K in keyof T]?: (element: HTMLElement, read: ReadField<T>) => T[K] | undefined
}

/** 单个元素的匹配结果。后处理可以通过 `read` 补取字段并修改 `hidden` */
export interface Row<T> {
    read: ReadField<T>
    hidden: boolean
}

/**
 * 将页面上的一类 DOM 元素接入过滤引擎
 *
 * @typeParam T - 提取函数与规则共用的字段类型
 */
interface Adapter<T> {
    name: string
    selectors: Selectors<T>
    rules: RuleSet<T>
    /**
     * 每次刷新先调用此函数，返回本批要检查或恢复显示的 DOM 元素。返回空数组时，本次刷新结束
     *
     * 例如，首页在 `full` 模式下收集全部视频卡片，在 `incr` 模式下只收集未标记为已处理的卡片
     * 需要同时检查整组元素的页面可以忽略 `mode`，例如评论区每次都收集全部回复
     */
    collect: (mode: Mode) => HTMLElement[]
    /**
     * 逐个判断元素是否已渲染到可以读取字段的程度，例如动态卡片是否已出现正文或头部
     *
     * 返回 `false` 时，本次不匹配该元素，不改变其显示状态，也不标记为已处理
     * 整批恢复显示时不调用此函数，尚未渲染完成的元素也会恢复显示
     */
    isReady?: (element: HTMLElement) => boolean
    /** 默认用 `sign` 标记属性配合 CSS 隐藏元素，`style` 则直接修改内联样式 */
    hideMode?: 'sign' | 'style'
    /** 是否标记已匹配过的元素，供增量收集时识别。默认开启 */
    markVisited?: boolean
    /**
     * 是否对本批所有元素暂停过滤，即使有已启用的黑名单规则
     *
     * 返回 `true` 时，解除本过滤器对本批元素的隐藏，跳过规则匹配和 `afterMatch`
     * 返回 `false` 或未提供时，引擎再根据黑名单和 `runWithoutBlack` 决定是否执行过滤
     */
    bypass?: () => boolean
    /**
     * 当 `bypass` 未要求跳过过滤，且普通和强制黑名单均未启用时，是否仍要执行过滤流程
     *
     * `hasWhite` 表示是否启用了白名单规则。返回 `false` 或未提供此函数时，整批恢复显示
     * 例如，评论区开启链式过滤后会返回 `true`，让 `afterMatch` 仍有机会检查回复之间的关系
     */
    runWithoutBlack?: (hasWhite: boolean) => boolean
    /**
     * 所有元素逐条匹配完毕后、统一更新 DOM 前调用一次，用于处理多条记录之间的关联
     *
     * `rows` 保存每条记录的字段读取器 `read` 和初步隐藏结果 `hidden`。直接修改 `row.hidden` 即可改变显示结果
     * 例如，父评论被隐藏时，链式过滤会先用 `exempt(row.read)` 检查回复是否命中白名单，再隐藏未获豁免的回复
     */
    afterMatch?: (rows: Row<T>[], exempt: (read: ReadField<T>) => boolean) => void
}

/**
 * 为当前批次中的单个元素创建字段读取器
 *
 * @remarks
 * 闭包按字段缓存首次读取的结果，供规则和后处理共享。调试模式会预先读取所有已配置的字段
 * 下一批次会重新创建读取器，以反映 DOM 的变化
 */
function fieldsFor<T>(element: HTMLElement, selectors: Selectors<T>, name: string): ReadField<T> {
    const values: Partial<T> = Object.create(null)
    const errors = config.isDebugMode ? new Map<keyof T, unknown>() : undefined
    const read: ReadField<T> = (key) => {
        if (!(key in values)) {
            // 占位避免字段循环依赖时无限递归。缺值或提取异常时也保留该键，防止重复读取
            values[key] = undefined
            try {
                values[key] = selectors[key]?.(element, read)
            } catch (error) {
                errors?.set(key, error)
            }
        }
        return values[key]
    }

    if (errors) {
        const lines = [name]
        for (const key in selectors) {
            const value = read(key)
            lines.push(`${key}: ${errors.has(key) ? '[ERROR] ' + String(errors.get(key)) : String(value)}`)
        }
        logger.debug(lines.join('\n'))
    }
    return read
}

/**
 * 创建过滤任务，先判定整批元素，再集中更新 DOM
 *
 * @param adapter - 提供候选元素、字段提取函数、规则和可选的后处理逻辑
 * @returns 刷新函数，默认全量检查。同一实例在下一帧执行前合并请求，全量优先于增量
 */
export function createFilter<T>(adapter: Adapter<T>) {
    const { name, selectors, hideMode = 'sign', markVisited = true } = adapter
    let pending: Mode | undefined

    function run(mode: Mode) {
        const start = config.isDebugMode ? performance.now() : 0
        const candidates = adapter.collect(mode)
        if (!candidates.length) return

        const active = activeRules(adapter.rules)
        const bypass = adapter.bypass?.() || (!active.hasBlack && !adapter.runWithoutBlack?.(active.hasWhite))
        const elements = !bypass && adapter.isReady ? candidates.filter(adapter.isReady) : candidates
        const rows: Row<T>[] = []
        if (!bypass || config.isDebugMode) {
            for (const element of elements) {
                const read = fieldsFor(element, selectors, name)
                rows.push({ read, hidden: !bypass && active.hide(read) })
            }
            if (!bypass) adapter.afterMatch?.(rows, active.exempt)
        }

        let hidden = 0
        for (let i = 0; i < elements.length; i++) {
            const element = elements[i]
            const hide = rows[i]?.hidden ?? false
            if (hide) hidden++
            // 向 toggleAttribute 传入目标状态，避免重复写入已符合预期的属性
            if (hideMode === 'sign') {
                element.toggleAttribute(config.filterHideSign, hide)
            } else if (hide) {
                if (element.style.display !== 'none' || element.style.getPropertyPriority('display') !== 'important') {
                    hideEle(element, hideMode)
                }
            } else if (element.style.display) {
                showEle(element, hideMode)
            }
            if (!bypass && markVisited) element.toggleAttribute(config.filterVisitSign, true)
        }
        if (config.isDebugMode) {
            const time = (performance.now() - start).toFixed(1)
            logger.debug(`${name} hide ${hidden} in ${elements.length} elements, mode=${mode}, time=${time}ms`)
        }
    }

    return (mode: Mode = 'full') => {
        if (pending) {
            if (mode === 'full') pending = 'full'
            return
        }
        pending = mode
        requestAnimationFrame(() => {
            const next = pending!
            pending = undefined
            try {
                run(next)
            } catch (error) {
                logger.error(`${name} check ${next} error`, error)
            }
        })
    }
}
