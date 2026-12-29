import config from '@/config'
import { logger } from '@/utils/logger'
import { hideEle, showEle } from '@/utils/tool'
import { activeRules, ReadField, RuleSet } from './rules'

export type Mode = 'full' | 'incr'
export type Selectors<T> = {
    [K in keyof T]?: (element: HTMLElement, read: ReadField<T>) => T[K] | undefined
}

export interface Row<T> {
    read: ReadField<T>
    hidden: boolean
}

interface Adapter<T> {
    name: string
    selectors: Selectors<T>
    rules: RuleSet<T>
    collect: (mode: Mode) => HTMLElement[]
    // 只在匹配时跳过未就绪的节点，恢复显示时仍处理整批。
    isReady?: (element: HTMLElement) => boolean
    hideMode?: 'sign' | 'style'
    markVisited?: boolean
    bypass?: () => boolean
    // 保留无黑名单时仍需处理的目标，如开启链式过滤的回复。
    runWithoutBlack?: (hasWhite: boolean) => boolean
    afterMatch?: (rows: Row<T>[], exempt: (read: ReadField<T>) => boolean) => void
}

function fieldsFor<T>(element: HTMLElement, selectors: Selectors<T>, name: string): ReadField<T> {
    const values: Partial<T> = Object.create(null)
    const errors = config.isDebugMode ? new Map<keyof T, unknown>() : undefined
    const read: ReadField<T> = (key) => {
        if (!(key in values)) {
            // 也缓存缺值和异常，避免同一条记录在名单判断和日志中重复取值。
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

// 每个目标独立合并同帧请求。先收集和判定整批，再集中写 DOM。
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
            // 指定 force 后，属性已符合预期时 toggleAttribute 不会重复写入。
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
