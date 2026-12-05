import { unsafeWindow } from '$'
import config from '@src/config'
import { uniq } from 'es-toolkit/array'
import { clamp } from 'es-toolkit/math'
import { bigram } from 'n-gram'
import { logger } from './logger'

// 匹配BV号
// Match a BV ID.
const bvidPattern = /(BV[1-9A-HJ-NP-Za-km-z]+)/
export const matchBvid = (s: string): string | null => {
    return bvidPattern.exec(s)?.[1] ?? null
}

// 匹配AVBV号
// Match an AV or BV ID.
const avidbvidPattern = /(av\d+|BV[1-9A-HJ-NP-Za-km-z]+)/
export const matchAvidBvid = (s: string): string | null => {
    return avidbvidPattern.exec(s)?.[1] ?? null
}

/**
 * 时间转换成秒
 * Convert the time to seconds.
 * @param timeStr 时间字符串 hh:mm:ss 或 mm:ss
 * Time in hh:mm:ss or mm:ss format.
 * @returns 秒数
 * Number of seconds.
 */
export const convertTimeToSec = (timeStr: string): number => {
    timeStr = timeStr.trim()
    if (/^\d+:\d\d:\d\d$/.test(timeStr)) {
        const parts = timeStr.split(':')
        return (
            parseInt(parts[0]) * 3600 +
            parseInt(parts[1]) * 60 +
            parseInt(parts[2])
        )
    }
    if (/^\d\d:\d\d$/.test(timeStr)) {
        const parts = timeStr.split(':')
        return parseInt(parts[0]) * 60 + parseInt(parts[1])
    }
    return Infinity
}

/**
 * 发布日期转换成距今天数
 * Convert the publication date to days ago.
 * @param dateStr 发布时间字符串，如 'xx小时前'、'3天前'、'昨天 17:35'、'm-dd'、'm月d日'
 * Publication time, such as hours ago, three days ago, yesterday at 17:35, or
 * a month and day.
 * @returns 天数
 * Number of days.
 */
export const convertDateToDays = (dateStr: string): number => {
    dateStr = dateStr.replace(/·/g, '').trim()
    // xx小时前，xx分钟前
    // Hours or minutes ago.
    if (/小时|小時|分钟|分鐘/.test(dateStr)) {
        return 0
    }
    // x天前
    // Days ago.
    const daysAgoMatch = dateStr.match(/^(\d+)天前$/)
    if (daysAgoMatch) {
        return Number(daysAgoMatch[1])
    }

    const now = new Date()
    const today = now.getTime()

    // 昨天 HH:mm
    // Yesterday at HH:mm.
    const yesterdayMatch = dateStr.match(/^昨天\s*(\d{1,2}):(\d{2})$/)
    if (yesterdayMatch) {
        const [, hourStr, minuteStr] = yesterdayMatch
        const target = new Date(now)

        target.setDate(target.getDate() - 1)
        target.setHours(Number(hourStr), Number(minuteStr), 0, 0)

        return (today - target.getTime()) / 86400000
    }

    const startOfToday = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
    ).getTime()

    // m月d日
    // Month and day format.
    const monthDayMatch = dateStr.match(/^(\d{1,2})月(\d{1,2})日$/)
    if (monthDayMatch) {
        const [, monthStr, dayStr] = monthDayMatch
        const month = Number(monthStr)
        const day = Number(dayStr)

        let target = new Date(now.getFullYear(), month - 1, day).getTime()

        if (target > startOfToday) {
            target = new Date(now.getFullYear() - 1, month - 1, day).getTime()
        }

        return (startOfToday - target) / 86400000
    }
    // m-dd
    if (/^\d{1,2}-\d{1,2}$/.test(dateStr)) {
        const [month, day] = dateStr.split('-').map(Number)

        let target = new Date(now.getFullYear(), month - 1, day).getTime()

        if (target > startOfToday) {
            target = new Date(now.getFullYear() - 1, month - 1, day).getTime()
        }
        return (startOfToday - target) / 86400000
    }
    // yyyy-m-d
    if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(dateStr)) {
        const [year, month, day] = dateStr.split('-').map(Number)
        const target = new Date(year, month - 1, day).getTime()

        return (startOfToday - target) / 86400000
    }
    return 0
}

/*
    根据coinLikeRatio计算视频质量
    对爬虫数据中投币点赞比在热门视频中所在排名进行拟合（百分制，4PL Formula）
    保持Quality在5%~80%时的高拟合度

    热门（质量要求适中）：f(x) = (-9.881-168.6)/(1+(x/0.3829)^0.6463)+168.6
    排行榜（较低）：h(x) = (-14.82-115.9)/(1+(x/0.05327)^0.6639)+115.9
    每周必看（严格）：p(x) = (1.534-173.4)/(1+(x/0.7463)^1.401)+173.4
*/
export const calcQuality = (ratio: number): number => {
    const A = -9.881
    const B = 6.463e-1
    const C = 3.829e-1
    const D = 1.686e2
    const ans = (A - D) / (1 + Math.pow(ratio / C, B)) + D
    return ans > 0 ? ans : 0
}

// 隐藏元素
// Hide the element.
export const hideEle = (ele: HTMLElement, hideMode: 'style' | 'sign') => {
    if (hideMode === 'sign') {
        // 避免和 greasyfork.org/scripts/481629 冲突
        // Avoid conflicts with Greasy Fork script 481629.
        ele.setAttribute(config.filterHideSign, '')
    } else {
        ele.style.setProperty('display', 'none', 'important')
    }
}
// 显示元素
// Show the element.
export const showEle = (ele: HTMLElement, hideMode: 'style' | 'sign') => {
    if (hideMode === 'sign') {
        ele.removeAttribute(config.filterHideSign)
    } else {
        ele.style.removeProperty('display')
    }
}
// 判断是否隐藏中
// Check whether the element is hidden.
export const isEleHide = (ele: HTMLElement, hideMode: 'style' | 'sign') => {
    if (hideMode === 'sign') {
        return ele.hasAttribute(config.filterHideSign)
    }
    return ele.style.display === 'none'
}

/**
 * 监听元素出现
 * Wait for an element to appear.
 * @param watchEle 被监听的元素
 * Element to observe.
 * @param selector 选择器
 * Selector.
 * @param isTargetNode 判断Mutation node是否为target的函数
 * Predicate that determines whether a mutation node is the target.
 */
export const waitForEle = async (
    watchEle: HTMLElement | Document,
    selector: string,
    isTargetNode: (node: HTMLElement) => boolean,
): Promise<HTMLElement | null> => {
    if (!selector) {
        return null
    }
    let ele = watchEle.querySelector(selector) as HTMLElement | null
    if (ele) {
        return ele
    }
    return await new Promise<HTMLElement | null>((resolve) => {
        const observer = new MutationObserver((mutationList) => {
            mutationList.forEach((mutation) => {
                if (mutation.addedNodes) {
                    mutation.addedNodes.forEach((node) => {
                        if (
                            node instanceof HTMLElement &&
                            isTargetNode(node)
                        ) {
                            observer.disconnect()
                            ele = watchEle.querySelector(
                                selector,
                            ) as HTMLElement | null
                            resolve(ele)
                        }
                    })
                }
            })
        })
        observer.observe(watchEle, { childList: true, subtree: true })
    })
}

/**
 * 判断是否为 Firefox 浏览器
 * Check whether the browser is Firefox.
 * @returns boolean
 */
export const isFirefox = (): boolean => {
    return navigator.userAgent.toLocaleLowerCase().includes('firefox')
}

/**
 * 将全角字符转换为半角字符
 * Convert full-width characters to half-width.
 * @param s 输入字符串
 * Input string.
 * @returns 转换后的字符串
 * Converted string.
 */
export const toHalfWidth = (s: string): string => {
    return s
        .replace(/\u3000/g, ' ')
        .replace(/[\uFF01-\uFF5E]/g, (ch) =>
            String.fromCharCode(ch.charCodeAt(0) - 0xfee0),
        )
}

/**
 * 在浏览器空闲时执行回调函数
 * Run the callback when the browser is idle.
 * @param callback 回调函数
 * Callback function.
 * @param waitTime 等待时间，单位毫秒，用于不支持 requestIdleCallback 的浏览器
 * Delay in milliseconds for browsers without requestIdleCallback.
 */
export const runInIdle = (callback: any, waitTime: number) => {
    if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(callback)
    } else {
        setTimeout(callback, waitTime)
    }
}

/**
 * 切换播放器模式 helper 方法，只适用于 video 页面和 bangumi 页面
 * Player mode helpers for video and series pages.
 * @param mode 目标模式
 * Target mode.
 */
export const playerGoTo = (
    mode: 'normal' | 'wide' | 'web' | 'mini' | 'full' | 'pip',
) => {
    const map = {
        normal: 0,
        wide: 1,
        web: 2,
        mini: 3,
        full: 4,
        pip: 5,
    }
    if (typeof unsafeWindow.player?.requestStatue === 'function') {
        unsafeWindow.player.requestStatue(map[mode]).catch((err: unknown) => {
            logger.error(`Failed to switch player mode to ${mode}:`, err)
        })
    }
}

/**
 * 判断是否为可编辑元素的事件
 * Check whether the event originated in an editable element.
 * @param event 目标事件
 * Target event.
 */
export const isEditableEvent = (event: Event): boolean => {
    return event.composedPath().some((target) => {
        if (!(target instanceof HTMLElement)) {
            return false
        }
        return (
            target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.isContentEditable
        )
    })
}

// NFKC正规化
// Normalize to NFKC.
const normalizeText = (value: unknown): string => {
    if (typeof value !== 'string') {
        return ''
    }
    return value.normalize('NFKC').toLowerCase().trim()
}

// 视频相关度评分参数
// Parameters for video relevance scoring.
const VIDEO_RELATIVITY_PARAMS = {
    tokenization: {
        segmenterLocale: 'zh',
        segmenterGranularity: 'word' as const,
    },
    scoreWeights: {
        unigramCoverage: 0.75,
        bigramProximity: 0.25,
    },
    fieldWeights: {
        title: 0.6,
        tags: 0.25,
        author: 0.1,
        description: 0.05,
    },
} as const

const tokenizeVideoRelativityText = (
    value: string,
    segmenter: Intl.Segmenter,
): string[] => {
    return Array.from(segmenter.segment(value))
        .filter(({ isWordLike }) => isWordLike)
        .map(({ segment }) => segment)
        .filter(Boolean)
}

const toTokenSet = (tokens: string[]): Set<string> => new Set(tokens)

const toBigramSet = (tokens: string[]): Set<string> => {
    const tokenBigrams = bigram(tokens) as unknown as string[][]
    return new Set(tokenBigrams.map((pair) => pair.join('\u0000')))
}

const calcTokenCoverage = (
    queryTokens: string[],
    fieldTokens: string[],
): number => {
    if (!queryTokens.length) {
        return 0
    }
    const fieldTokenSet = toTokenSet(fieldTokens)
    const matchedTokenCount = queryTokens.filter((token) =>
        fieldTokenSet.has(token),
    ).length
    return matchedTokenCount / queryTokens.length
}

const calcBigramCoverage = (
    queryTokens: string[],
    fieldTokens: string[],
): number => {
    const queryBigramSet = toBigramSet(queryTokens)
    if (!queryBigramSet.size) {
        return 0
    }
    const fieldBigramSet = toBigramSet(fieldTokens)
    const matchedBigramCount = Array.from(queryBigramSet).filter((pair) =>
        fieldBigramSet.has(pair),
    ).length
    return matchedBigramCount / queryBigramSet.size
}

const calcVideoRelativityFieldScore = (
    queryTokens: string[],
    fieldTokens: string[],
): number => {
    const unigramCoverage = calcTokenCoverage(queryTokens, fieldTokens)
    if (queryTokens.length < 2) {
        return unigramCoverage
    }

    const bigramCoverage = calcBigramCoverage(queryTokens, fieldTokens)
    const { unigramCoverage: unigramWeight, bigramProximity: bigramWeight } =
        VIDEO_RELATIVITY_PARAMS.scoreWeights
    return unigramCoverage * (unigramWeight + bigramWeight * bigramCoverage)
}

const calcVideoRelativityTagsScore = (
    queryTokens: string[],
    tags: string[],
    segmenter: Intl.Segmenter,
): number => {
    const tagTokens = tags.map((tag) =>
        tokenizeVideoRelativityText(tag, segmenter),
    )
    const allTagTokens = tagTokens.flat()
    const unigramCoverage = calcTokenCoverage(queryTokens, allTagTokens)
    if (queryTokens.length < 2) {
        return unigramCoverage
    }

    const queryBigramSet = toBigramSet(queryTokens)
    const tagBigramUnion = new Set(
        tagTokens.flatMap((tokens) => Array.from(toBigramSet(tokens))),
    )
    const matchedBigramCount = Array.from(queryBigramSet).filter(
        (queryBigram) => {
            return tagBigramUnion.has(queryBigram)
        },
    ).length
    const bigramCoverage = queryBigramSet.size
        ? matchedBigramCount / queryBigramSet.size
        : 0
    const { unigramCoverage: unigramWeight, bigramProximity: bigramWeight } =
        VIDEO_RELATIVITY_PARAMS.scoreWeights
    return unigramCoverage * (unigramWeight + bigramWeight * bigramCoverage)
}

/**
 * 计算搜索关键词与视频的相关度(0~1)
 * Compute relevance between the search term and video (0–1).
 * hit_columns非空: 搜索引擎已命中, 返回1
 * If the search engine reports matching columns, return 1.
 * hit_columns为空: 按字段加权计算关键词与标题/标签/作者/简介的相关度
 * With no hit_columns, weight the title, tags, author and description when
 * scoring the search term.
 * 数据缺失或浏览器不支持 Intl.Segmenter: 返回undefined
 * Return undefined if data is missing or Intl.Segmenter is unavailable.
 * @param keyword 搜索关键词
 * Search term.
 * @param title 视频标题
 * Video title.
 * @param description 视频简介
 * Video description.
 * @param author 视频作者
 * Video author.
 * @param tags 标签关键词列表
 * Tag keywords.
 * @param hitColumns 搜索结果原始数据中的hit_columns字段
 * The hit_columns field in the original search results.
 */
export const calcVideoRelativity = (
    keyword: string,
    title: string,
    description: string,
    author: string,
    tags: string[],
    hitColumns: unknown,
): number | undefined => {
    if (!Array.isArray(hitColumns)) {
        return undefined
    }

    // hit_columns 直接命中
    // Direct hit in hit_columns.
    if (hitColumns.length > 0) {
        return 1
    }

    // 正规化
    // Normalize.
    keyword = normalizeText(keyword)
    title = normalizeText(title)
    description = normalizeText(description)
    author = normalizeText(author)
    tags = tags.map((tag) => normalizeText(tag))

    // 直接命中title/keyword/tag
    // Direct match in title, keyword or tag.
    if (
        title.includes(keyword) ||
        author.includes(keyword) ||
        tags.includes(keyword)
    ) {
        return 1
    }

    // 不支持分词器的浏览器
    // Browsers without a word segmenter.
    if (typeof Intl === 'undefined' || typeof Intl.Segmenter !== 'function') {
        return undefined
    }

    // 分词
    // Segment the text into words.
    const segmenter = new Intl.Segmenter(
        VIDEO_RELATIVITY_PARAMS.tokenization.segmenterLocale,
        {
            granularity:
                VIDEO_RELATIVITY_PARAMS.tokenization.segmenterGranularity,
        },
    )
    const queryTokens = uniq(tokenizeVideoRelativityText(keyword, segmenter))
    if (!queryTokens.length) {
        return undefined
    }

    // 各字段评分
    // Score each field.
    const titleScore = calcVideoRelativityFieldScore(
        queryTokens,
        tokenizeVideoRelativityText(title, segmenter),
    )
    const descriptionScore = calcVideoRelativityFieldScore(
        queryTokens,
        tokenizeVideoRelativityText(description, segmenter),
    )
    const authorScore = calcVideoRelativityFieldScore(
        queryTokens,
        tokenizeVideoRelativityText(author, segmenter),
    )
    const tagsScore = calcVideoRelativityTagsScore(
        queryTokens,
        tags,
        segmenter,
    )
    const {
        title: titleWeight,
        tags: tagsWeight,
        author: authorWeight,
        description: descriptionWeight,
    } = VIDEO_RELATIVITY_PARAMS.fieldWeights

    const finalScore =
        titleWeight * titleScore +
        tagsWeight * tagsScore +
        authorWeight * authorScore +
        descriptionWeight * descriptionScore

    return clamp(finalScore, 0, 1)
}

// vi: set shiftwidth=4 tabstop=4 expandtab:
