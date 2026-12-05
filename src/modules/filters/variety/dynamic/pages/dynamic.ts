import { coreCheck } from '@src/modules/filters/core/core'
import config from '@src/config'
import { Group } from '@src/types/collection'
import {
    ContextMenuTargetHandler,
    FilterContextMenu,
    IMainFilter,
    SelectorResult,
    SubFilterPair,
} from '@src/types/filter'
import { logger } from '@src/utils/logger'
import { isPageDynamic } from '@src/utils/pageType'
import { GM_getValue, GM_setValue } from '$'
import { uniq } from 'es-toolkit/array'
import { convertTimeToSec, showEle, waitForEle } from '@src/utils/tool'
import {
    DynContentFilter,
    DynDurationFilter,
    DynDynVideoFilter,
    DynPlaybackFilter,
    DynUploaderFilter,
    DynVideoTitleFilter,
} from '../subFilters/black'
import {
    DynContentWhiteFilter,
    DynVideoTitleWhiteFilter,
} from '../subFilters/white'

const GM_KEYS = {
    black: {
        uploader: {
            statusKey: 'dyn-uploader-filter-status',
            valueKey: 'dyn-uploader-filter-value',
        },
        duration: {
            statusKey: 'dyn-duration-filter-status',
            valueKey: 'global-duration-filter-value',
        },
        title: {
            statusKey: 'dyn-title-keyword-filter-status',
            valueKey: 'global-title-keyword-filter-value',
        },
        content: {
            statusKey: 'dyn-content-keyword-filter-status',
            valueKey: 'global-content-keyword-filter-value',
        },
        // 动态视频
        // Video post.
        dynVideo: {
            statusKey: 'dyn-dyn-video-filter-status',
        },
        // 直播回放
        // Stream replay.
        playback: {
            statusKey: 'dyn-playback-filter-status',
        },
    },
    white: {
        title: {
            statusKey: 'dyn-video-title-white-filter-status',
            valueKey: 'global-title-keyword-whitelist-filter-value',
        },
        content: {
            statusKey: 'dyn-content-white-filter-status',
            valueKey: 'global-content-keyword-whitelist-filter-value',
        },
    },
}

// 动态信息提取
// Extract feed post information.
let isAllDyn = true // 是否为全部动态
// Whether all feed posts are selected.
const selectorFns = {
    uploader: (dyn: HTMLElement): SelectorResult => {
        if (!isAllDyn) {
            return undefined
        }
        return dyn.querySelector('.bili-dyn-title__text')?.textContent?.trim()
    },
    duration: (dyn: HTMLElement): SelectorResult => {
        const time = dyn
            .querySelector(
                '.bili-dyn-card-video__cover-shadow .duration-time, ' +
                    '.bili-dyn-card-video__duration',
            )
            ?.textContent?.trim()
        return time ? convertTimeToSec(time) : undefined
    },
    title: (dyn: HTMLElement): SelectorResult => {
        return dyn
            .querySelector('.bili-dyn-card-video__title')
            ?.textContent?.trim()
    },
    content: (dyn: HTMLElement): SelectorResult => {
        return Array.from(
            dyn.querySelectorAll(
                `.bili-dyn-content :is(
                    .dyn-card-opus__title,
                    .bili-rich-text__content >
                        span:not(.bili-rich-text-module.at),
                    .dyn-card-opus__summary span
                )`,
            ),
        )
            .map((v) => v?.textContent?.trim())
            .filter((v) => v?.trim())
            .join('\n')
    },
    dynVideo: (dyn: HTMLElement): SelectorResult => {
        return !!dyn
            .querySelector('.bili-dyn-time')
            ?.textContent?.includes('动态视频')
    },
    playback: (dyn: HTMLElement): SelectorResult => {
        return !!dyn
            .querySelector('.bili-dyn-time')
            ?.textContent?.includes('直播回放')
    },
}

class DynamicFilterDynamic implements IMainFilter {
    target: HTMLElement | undefined

    // 黑名单
    // Blocklist.
    dynUploaderFilter = new DynUploaderFilter()
    dynDurationFilter = new DynDurationFilter()
    dynVideoTitleFilter = new DynVideoTitleFilter()
    dynContentFilter = new DynContentFilter()
    dynDynVideoFilter = new DynDynVideoFilter()
    dynPlaybackFilter = new DynPlaybackFilter()
    // 白名单
    // Allowlist.
    dynVideoTitleWhiteFilter = new DynVideoTitleWhiteFilter()
    dynContentWhiteFilter = new DynContentWhiteFilter()

    init() {
        // 黑名单
        // Blocklist.
        this.dynUploaderFilter.setParam(
            GM_getValue(GM_KEYS.black.uploader.valueKey, []),
        )
        this.dynDurationFilter.setParam(
            GM_getValue(GM_KEYS.black.duration.valueKey, 0),
        )
        this.dynVideoTitleFilter.setParam(
            GM_getValue(GM_KEYS.black.title.valueKey, []),
        )
        this.dynContentFilter.setParam(
            GM_getValue(GM_KEYS.black.content.valueKey, []),
        )
        // 白名单
        // Allowlist.
        this.dynVideoTitleWhiteFilter.setParam(
            GM_getValue(GM_KEYS.white.title.valueKey, []),
        )
        this.dynContentWhiteFilter.setParam(
            GM_getValue(GM_KEYS.white.content.valueKey, []),
        )
    }

    async check(mode?: 'full' | 'incr') {
        if (!this.target) {
            return
        }
        let revertAll = false
        if (!(
            this.dynUploaderFilter.isEnable ||
            this.dynDurationFilter.isEnable ||
            this.dynVideoTitleFilter.isEnable ||
            this.dynContentFilter.isEnable ||
            this.dynDynVideoFilter.isEnable ||
            this.dynPlaybackFilter.isEnable
        )) {
            revertAll = true
        }
        const timer = performance.now()

        // 是否选中全部动态
        // Whether the All posts option is selected.
        isAllDyn = !!this.target.querySelector('.bili-dyn-list-tabs')

        // 提取元素
        // Extract elements.
        let selector = `.bili-dyn-list__item`
        if (mode === 'incr') {
            selector += `:not([${config.filterVisitSign}])`
        }
        const dyns = Array.from(
            this.target.querySelectorAll<HTMLElement>(selector),
        )
        if (!dyns.length) {
            return
        }
        if (revertAll) {
            dyns.forEach((v) => showEle(v, 'sign'))
            return
        }

        if (config.isDebugMode) {
            dyns.forEach((v) => {
                logger.debug(
                    [
                        `DynamicFilterDynamic`,
                        `uploader: ${selectorFns.uploader(v)}`,
                        `title: ${selectorFns.title(v)}`,
                        `duration: ${selectorFns.duration(v)}`,
                        `content: ${selectorFns.content(v)}`,
                        `shortVideo: ${selectorFns.dynVideo(v)}`,
                        `playback: ${selectorFns.playback(v)}`,
                    ].join('\n'),
                )
            })
        }

        // 筛掉未渲染节点 #318
        // Skip nodes that have not rendered yet (#318).
        // 动态列表过长时部分节点内部未渲染就被检测标记导致漏筛
        // In a long feed, items marked before their children render may escape
        // filtering.
        const filteredDyns = dyns.filter(
            (dyn) =>
                !!dyn.querySelector(
                    '.bili-dyn-item__body, .bili-dyn-item__header',
                ),
        )

        // 构建黑白检测任务
        // Build blocklist and allowlist checks.
        const blackPairs: SubFilterPair[] = []
        this.dynUploaderFilter.isEnable &&
            blackPairs.push([this.dynUploaderFilter, selectorFns.uploader])
        this.dynDurationFilter.isEnable &&
            blackPairs.push([this.dynDurationFilter, selectorFns.duration])
        this.dynVideoTitleFilter.isEnable &&
            blackPairs.push([this.dynVideoTitleFilter, selectorFns.title])
        this.dynContentFilter.isEnable &&
            blackPairs.push([this.dynContentFilter, selectorFns.content])
        this.dynDynVideoFilter.isEnable &&
            blackPairs.push([this.dynDynVideoFilter, selectorFns.dynVideo])
        this.dynPlaybackFilter.isEnable &&
            blackPairs.push([this.dynPlaybackFilter, selectorFns.playback])
        const whitePairs: SubFilterPair[] = []
        this.dynVideoTitleWhiteFilter.isEnable &&
            whitePairs.push([this.dynVideoTitleWhiteFilter, selectorFns.title])
        this.dynContentWhiteFilter.isEnable &&
            whitePairs.push([this.dynContentWhiteFilter, selectorFns.content])

        // 检测
        // Run checks.
        const blackIdxSet = await coreCheck(
            filteredDyns,
            true,
            'sign',
            blackPairs,
            whitePairs,
        )
        const time = (performance.now() - timer).toFixed(1)
        logger.debug(
            `DynamicFilterDynamic hide ${blackIdxSet.size} ` +
                `in ${filteredDyns.length} dyns, ` +
                `mode=${mode}, time=${time}`,
        )
    }

    checkFull() {
        this.check('full').catch((err) => {
            logger.error('DynamicFilterDynamic check full error', err)
        })
    }

    checkIncr() {
        this.check('incr').catch((err) => {
            logger.error('DynamicFilterDynamic check incr error', err)
        })
    }

    observe() {
        waitForEle(
            document,
            '.bili-dyn-home--member',
            (node: HTMLElement): boolean =>
                node.className === 'bili-dyn-home--member',
        ).then((ele) => {
            if (!ele) {
                return
            }

            logger.debug('DynamicFilterDynamic target appear')
            this.target = ele
            this.checkFull()

            new MutationObserver(() => {
                this.checkIncr()
            }).observe(this.target, { childList: true, subtree: true })
        })
    }
}

//==================================================================================================

const mainFilter = new DynamicFilterDynamic()

export const dynamicFilterDynamicEntry = async () => {
    mainFilter.init()
    mainFilter.observe()
}

export const dynamicFilterDynamicGroups: Group[] = [
    {
        name: '动态发布人过滤',
        items: [
            {
                type: 'switch',
                id: GM_KEYS.black.uploader.statusKey,
                name: '启用 动态发布人过滤 (右键单击用户名)',
                noStyle: true,
                enableFn: () => {
                    mainFilter.dynUploaderFilter.enable()
                    mainFilter.checkFull()
                },
                disableFn: () => {
                    mainFilter.dynUploaderFilter.disable()
                    mainFilter.checkFull()
                },
            },
            {
                type: 'editor',
                id: GM_KEYS.black.uploader.valueKey,
                name: '编辑 动态发布用户黑名单',
                editorTitle: '动态发布用户 黑名单',
                description: ['右键屏蔽的用户会出现在首行'],
                editorDescription: ['一行一个用户名，保存时自动去重'],
                saveFn: async () => {
                    mainFilter.dynUploaderFilter.setParam(
                        GM_getValue(GM_KEYS.black.uploader.valueKey, []),
                    )
                    mainFilter.checkFull()
                },
            },
        ],
    },
    {
        name: '动态内视频时长过滤',
        items: [
            {
                type: 'switch',
                id: GM_KEYS.black.duration.statusKey,
                name: '启用 时长过滤',
                noStyle: true,
                enableFn: () => {
                    mainFilter.dynDurationFilter.enable()
                    mainFilter.checkFull()
                },
                disableFn: () => {
                    mainFilter.dynDurationFilter.disable()
                    mainFilter.checkFull()
                },
            },
            {
                type: 'number',
                id: GM_KEYS.black.duration.valueKey,
                name: '设定最低时长（0~300s）',
                noStyle: true,
                minValue: 0,
                maxValue: 300,
                step: 1,
                defaultValue: 60,
                disableValue: 0,
                addonText: '秒',
                fn: (value: number) => {
                    mainFilter.dynDurationFilter.setParam(value)
                    mainFilter.checkFull()
                },
            },
        ],
    },
    {
        name: '动态内视频标题过滤',
        items: [
            {
                type: 'switch',
                id: GM_KEYS.black.title.statusKey,
                name: '启用 视频标题关键词过滤',
                noStyle: true,
                enableFn: () => {
                    mainFilter.dynVideoTitleFilter.enable()
                    mainFilter.checkFull()
                },
                disableFn: () => {
                    mainFilter.dynVideoTitleFilter.disable()
                    mainFilter.checkFull()
                },
            },
            {
                type: 'editor',
                id: GM_KEYS.black.title.valueKey,
                name: '编辑 视频标题关键词黑名单',
                editorTitle: '视频标题关键词 黑名单',
                editorDescription: [
                    '每行一个关键词或正则，不区分大小写、全半角',
                    '请勿使用过于激进的关键词或正则',
                    '正则默认 ius 模式，无需 flag，语法：/abc|\\d+/',
                ],
                saveFn: async () => {
                    mainFilter.dynVideoTitleFilter.setParam(
                        GM_getValue(GM_KEYS.black.title.valueKey, []),
                    )
                    mainFilter.checkFull()
                },
            },
        ],
    },
    {
        name: '动态内容过滤',
        items: [
            {
                type: 'switch',
                id: GM_KEYS.black.content.statusKey,
                name: '启用 动态内容关键词过滤',
                description: ['不覆盖动态内视频标题'],
                noStyle: true,
                enableFn: () => {
                    mainFilter.dynContentFilter.enable()
                    mainFilter.checkFull()
                },
                disableFn: () => {
                    mainFilter.dynContentFilter.disable()
                    mainFilter.checkFull()
                },
            },
            {
                type: 'editor',
                id: GM_KEYS.black.content.valueKey,
                name: '编辑 动态内容关键词黑名单',
                editorTitle: '动态内容关键词 黑名单',
                editorDescription: [
                    '每行一个关键词或正则，不区分大小写、全半角',
                    '请勿使用过于激进的关键词或正则',
                    '正则默认 ius 模式，无需 flag，语法：/abc|\\d+/',
                ],
                saveFn: async () => {
                    mainFilter.dynContentFilter.setParam(
                        GM_getValue(GM_KEYS.black.content.valueKey, []),
                    )
                    mainFilter.checkFull()
                },
            },
        ],
    },
    {
        name: '按类型过滤',
        items: [
            {
                type: 'switch',
                id: GM_KEYS.black.dynVideo.statusKey,
                name: '过滤 动态视频',
                noStyle: true,
                enableFn: () => {
                    mainFilter.dynDynVideoFilter.enable()
                    mainFilter.checkFull()
                },
                disableFn: () => {
                    mainFilter.dynDynVideoFilter.disable()
                    mainFilter.checkFull()
                },
            },
            {
                type: 'switch',
                id: GM_KEYS.black.playback.statusKey,
                name: '过滤 直播回放',
                noStyle: true,
                enableFn: () => {
                    mainFilter.dynPlaybackFilter.enable()
                    mainFilter.checkFull()
                },
                disableFn: () => {
                    mainFilter.dynPlaybackFilter.disable()
                    mainFilter.checkFull()
                },
            },
        ],
    },
    {
        name: '白名单 免过滤',
        items: [
            {
                type: 'switch',
                id: GM_KEYS.white.title.statusKey,
                name: '启用 标题关键词白名单',
                noStyle: true,
                enableFn: () => {
                    mainFilter.dynVideoTitleWhiteFilter.enable()
                    mainFilter.checkFull()
                },
                disableFn: () => {
                    mainFilter.dynVideoTitleWhiteFilter.disable()
                    mainFilter.checkFull()
                },
            },
            {
                type: 'editor',
                id: GM_KEYS.white.title.valueKey,
                name: '编辑 标题关键词白名单',
                editorTitle: '标题关键词 白名单',
                editorDescription: [
                    '每行一个关键词或正则，不区分大小写、全半角',
                    '请勿使用过于激进的关键词或正则',
                    '正则默认 ius 模式，无需 flag，语法：/abc|\\d+/',
                ],
                saveFn: async () => {
                    mainFilter.dynVideoTitleWhiteFilter.setParam(
                        GM_getValue(GM_KEYS.white.title.valueKey, []),
                    )
                    mainFilter.checkFull()
                },
            },
            {
                type: 'switch',
                id: GM_KEYS.white.content.statusKey,
                name: '启用 动态内容关键词白名单',
                description: ['不覆盖动态内视频标题'],
                noStyle: true,
                enableFn: () => {
                    mainFilter.dynContentWhiteFilter.enable()
                    mainFilter.checkFull()
                },
                disableFn: () => {
                    mainFilter.dynContentWhiteFilter.disable()
                    mainFilter.checkFull()
                },
            },
            {
                type: 'editor',
                id: GM_KEYS.white.content.valueKey,
                name: '编辑 动态内容关键词白名单',
                editorTitle: '动态内容关键词 白名单',
                editorDescription: [
                    '每行一个关键词或正则，不区分大小写、全半角',
                    '请勿使用过于激进的关键词或正则',
                    '正则默认 ius 模式，无需 flag，语法：/abc|\\d+/',
                ],
                saveFn: async () => {
                    mainFilter.dynContentWhiteFilter.setParam(
                        GM_getValue(GM_KEYS.white.content.valueKey, []),
                    )
                    mainFilter.checkFull()
                },
            },
        ],
    },
]

// 右键菜单handler
// Context menu handler.
export const dynamicFilterDynamicHandler: ContextMenuTargetHandler = (
    target: HTMLElement,
): FilterContextMenu[] => {
    if (!isPageDynamic()) {
        return []
    }
    const menus: FilterContextMenu[] = []
    if (target.classList.contains('bili-dyn-title__text')) {
        const uploader = target.textContent?.trim()
        if (uploader && mainFilter.dynUploaderFilter.isEnable) {
            menus.push({
                name: '隐藏用户动态：',
                subject: uploader,
                fn: async () => {
                    try {
                        mainFilter.dynUploaderFilter.addParam(uploader)
                        mainFilter.checkFull()
                        const arr: string[] = GM_getValue(
                            GM_KEYS.black.uploader.valueKey,
                            [],
                        )
                        arr.unshift(uploader)
                        GM_setValue(GM_KEYS.black.uploader.valueKey, uniq(arr))
                    } catch (err) {
                        logger.error(
                            'dynamicFilterDynamicHandler add uploader ' +
                                `${uploader} failed`,
                            err,
                        )
                    }
                },
            })
        }
    }
    return menus
}

// vi: set shiftwidth=4 tabstop=4 expandtab:
