import config from '@src/config'
import { SubFilterPair } from '@src/types/filter'
import { hideEle, showEle } from '@src/utils/tool'
import { useThrottleFn } from '@vueuse/core'
import { limitAsync } from 'es-toolkit/promise'

// 限制并发
// Limit concurrency.
const limit = limitAsync((fn: () => Promise<void>) => fn(), 10)

const rawCheck = async (
    elements: HTMLElement[],
    enableFilterVisitSign = true,
    hideMode: 'style' | 'sign',
    blackPairs: SubFilterPair[],
    whitePairs?: SubFilterPair[],
    forceBlackPairs?: SubFilterPair[],
): Promise<Set<number>> => {
    const toHideIdx = new Set<number>()

    const tasks = elements.map((el, idx) =>
        limit(async () => {
            const blackTasks: Promise<void>[] = []
            blackPairs.forEach((pair) => {
                blackTasks.push(pair[0].check(el, pair[1]))
            })
            const forceBlackTasks: Promise<void>[] = []
            forceBlackPairs?.forEach((pair) => {
                forceBlackTasks.push(pair[0].check(el, pair[1]))
            })
            await Promise.all(blackTasks).catch(async () => {
                // 命中黑名单，构建白名单任务
                // Build allowlist checks after a block filter matches.
                const whiteTasks: Promise<void>[] = []
                whitePairs?.forEach((pair) => {
                    whiteTasks.push(pair[0].check(el, pair[1]))
                })
                await Promise.all(whiteTasks)
                    .then(() => {
                        // 命中黑名单，未命中白名单
                        // Matched a block filter without an allowlist
                        // exception.
                        toHideIdx.add(idx)
                    })
                    .catch(() => {})
            })
            await Promise.all(forceBlackTasks).catch(() => {
                // 命中高权限黑名单
                // Matched a high-priority block filter.
                toHideIdx.add(idx)
            })
        }),
    )

    await Promise.all(tasks)
        .catch(() => {})
        .finally(() => {
            // 隐藏元素、标记已访问
            // Hide the element and mark it as visited.
            requestAnimationFrame(() => {
                for (let i = 0; i < elements.length; i++) {
                    toHideIdx.has(i)
                        ? hideEle(elements[i], hideMode)
                        : showEle(elements[i], hideMode)
                    enableFilterVisitSign &&
                        elements[i].setAttribute(config.filterVisitSign, '')
                }
            })
        })
    return toHideIdx
}

const throttledCheck = useThrottleFn(rawCheck, 100, true)

/**
 * 检测元素列表中每个元素是否合法, 隐藏不合法的元素
 * Validate each element in the list and hide those that fail.
 * 对选取出的元素内容进行并发检测
 * Check the selected elements concurrently.
 * @param elements 元素列表
 * Elements to check.
 * @param enableFilterVisitSign 是否标记已检测过
 * Whether to mark elements as checked.
 * @param hideMode 隐藏模式，style 用display none隐藏，sign 用 attribute 隐藏
 * Hide mode: style sets display to none, while sign sets an attribute.
 * @param blackPairs 黑名单过滤器与使用的选择函数列表
 * Blocked filters paired with their selector functions.
 * @param whitePairs 白名单过滤器与使用的选择函数列表
 * Allowlist filters and their selector functions.
 * @param forceBlackPairs 高权限黑名单过滤器与使用的选择函数列表
 * High-priority block filters and their selector functions.
 * @param noThrottle 是否节流
 * Whether to bypass throttling.
 */
export const coreCheck = async (
    elements: HTMLElement[],
    enableFilterVisitSign = true,
    hideMode: 'style' | 'sign',
    blackPairs: SubFilterPair[],
    whitePairs?: SubFilterPair[],
    forceBlackPairs?: SubFilterPair[],
    noThrottle?: boolean,
): Promise<Set<number>> => {
    if (noThrottle) {
        return rawCheck(
            elements,
            enableFilterVisitSign,
            hideMode,
            blackPairs,
            whitePairs,
            forceBlackPairs,
        )
    }
    return (
        (await throttledCheck(
            elements,
            enableFilterVisitSign,
            hideMode,
            blackPairs,
            whitePairs,
            forceBlackPairs,
        )) ?? new Set<number>()
    )
}

// vi: set shiftwidth=4 tabstop=4 expandtab:
