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
import fetchHook from '@src/utils/fetch'
import { logger } from '@src/utils/logger'
import { isPageSearch } from '@src/utils/pageType'
import { GM_getValue, GM_setValue, unsafeWindow } from '$'
import { uniq } from 'es-toolkit/array'
import {
    calcVideoRelativity,
    convertTimeToSec,
    matchBvid,
    showEle,
    waitForEle,
} from '@src/utils/tool'
import {
    VideoBvidFilter,
    VideoDurationFilter,
    VideoRelativityFilter,
    VideoTitleFilter,
    VideoUploaderFilter,
    VideoUploaderKeywordFilter,
} from '../subFilters/black'
import {
    VideoTitleWhiteFilter,
    VideoUploaderWhiteFilter,
} from '../subFilters/white'

const GM_KEYS = {
    black: {
        duration: {
            statusKey: 'search-duration-filter-status',
            valueKey: 'global-duration-filter-value',
        },
        uploader: {
            statusKey: 'search-uploader-filter-status',
            valueKey: 'global-uploader-filter-value',
        },
        uploaderKeyword: {
            statusKey: 'search-uploader-keyword-filter-status',
            valueKey: 'global-uploader-keyword-filter-value',
        },
        bvid: {
            statusKey: 'search-bvid-filter-status',
            valueKey: 'global-bvid-filter-value',
        },
        title: {
            statusKey: 'search-title-keyword-filter-status',
            valueKey: 'global-title-keyword-filter-value',
        },
        relativity: {
            statusKey: 'search-relativity-filter-status',
            valueKey: 'search-relativity-threshold-value',
        },
    },
    white: {
        uploader: {
            statusKey: 'search-uploader-whitelist-filter-status',
            valueKey: 'global-uploader-whitelist-filter-value',
        },
        title: {
            statusKey: 'search-title-keyword-whitelist-filter-status',
            valueKey: 'global-title-keyword-whitelist-filter-value',
        },
    },
}

// 相似度筛选所需字段
// Fields used to filter by similarity.
interface RelativityItem {
    title: string
    description: string
    author: string
    tag: string
    hit_columns?: unknown
}

// 提取相似度筛选所需字段
// Extract the fields needed to score similarity.
const toRelativityItem = (data: any): RelativityItem | undefined => {
    if (typeof data?.bvid !== 'string' || !data.bvid) {
        return undefined
    }
    return {
        // 标题去除搜索高亮em标签
        // Remove search-highlight em tags from the title.
        title:
            typeof data.title === 'string'
                ? data.title.replace(/<[^>]+>/g, '')
                : '',
        description:
            typeof data.description === 'string' ? data.description : '',
        author: typeof data.author === 'string' ? data.author : '',
        tag: typeof data.tag === 'string' ? data.tag : '',
        hit_columns: data.hit_columns,
    }
}

// 用map按bvid缓存视频搜索API返回的原始数据
// Cache raw search API results by BV ID in a map.
const relativityMap = new Map<string, RelativityItem>()

// 相关性过滤开关状态, 关闭时钩子不解析响应
// Whether relevance filtering is enabled; skip parsing responses when
// disabled.
let relativityHookEnabled = false

// 拦截搜索API响应, 每次翻页更新map
// Read search API responses and update the map on every page change.
let relativityHookRegistered = false
const registerRelativityFetchHook = () => {
    if (relativityHookRegistered) {
        return
    }
    relativityHookRegistered = true

    fetchHook.addPostFn(async (input, init, resp) => {
        if (!relativityHookEnabled) {
            return
        }
        try {
            const url =
                typeof input === 'string'
                    ? input
                    : input instanceof URL
                      ? input.href
                      : input.url
            const method = (init?.method ?? 'GET').toUpperCase()
            if (
                method !== 'GET' ||
                !url.includes('api.bilibili.com') ||
                !url.includes('/search/type')
            ) {
                return
            }
            const searchType = new URL(url, location.origin).searchParams.get(
                'search_type',
            )
            if (searchType !== 'video') {
                return
            }
            const json = await resp?.clone().json()
            const result = json?.data?.result
            if (!Array.isArray(result)) {
                return
            }
            result.forEach((item: any) => {
                const relativityItem = toRelativityItem(item)
                if (relativityItem) {
                    relativityMap.set(item.bvid, relativityItem)
                }
            })
            logger.debug(
                'VideoFilterSearch relativityMap updated, ' +
                    `size=${relativityMap.size}`,
            )
        } catch (err) {
            logger.error('VideoFilterSearch relativity fetch hook error', err)
        }
    })
}

// 首屏数据不经过翻页API, 从pinia中取result_type为video的部分
// The first page bypasses the pagination API. Read entries with result_type
// video from Pinia.
const getFirstPageVideoItem = (bvid: string): any | undefined => {
    const result = (unsafeWindow as any).__pinia?.searchResponse
        ?.searchAllResponse?.result
    if (!Array.isArray(result)) {
        return undefined
    }
    for (let i = result.length - 1; i >= 0; i--) {
        const data = result[i]?.data
        if (result[i]?.result_type === 'video' && Array.isArray(data)) {
            return data.find((item: any) => item?.bvid === bvid)
        }
    }
    return undefined
}

// 卡片元素自身的vue实例兜底, 字段结构与API不同: 作者为对象取name, tag与hit_columns为空
// Fall back to the card's Vue instance: the author is an object with a name;
// tags and hit_columns are empty.
const getCardVideoItem = (video: HTMLElement): RelativityItem | undefined => {
    const info = (video.querySelector('.bili-video-card') as any)?.__VUE__?.[0]
        ?.props?.info
    if (!info || typeof info !== 'object') {
        return undefined
    }
    return {
        title: typeof info.title === 'string' ? info.title : '',
        description:
            typeof info.description === 'string' ? info.description : '',
        author: typeof info.author?.name === 'string' ? info.author.name : '',
        tag: '',
        hit_columns: [],
    }
}

// 视频列表信息提取
// Extract information from the video list.
const selectorFns = {
    duration: (video: HTMLElement): SelectorResult => {
        const duration = video
            .querySelector('.bili-video-card__stats__duration')
            ?.textContent?.trim()
        return (duration && convertTimeToSec(duration)) ?? undefined
    },
    title: (video: HTMLElement): SelectorResult => {
        return video
            .querySelector('.bili-video-card__info--tit')
            ?.textContent?.trim()
    },
    bvid: (video: HTMLElement): SelectorResult => {
        const href =
            video
                .querySelector('.bili-video-card__wrap > a')
                ?.getAttribute('href') ||
            video
                .querySelector('.bili-video-card__info--right > a')
                ?.getAttribute('href')
        return (href && matchBvid(href)) ?? undefined
    },
    // 相关度百分数
    // Relevance percentage.
    // hit_columns 非空为100(搜索命中)
    // A nonempty hit_columns gets 100 for an exact search hit.
    // hit_columns 为空按 bigram 覆盖率二次筛查(0~100)
    // If hit_columns is empty, rescore using bigram coverage (0–100).
    relativity: (video: HTMLElement): SelectorResult => {
        if (video.closest('.user-list')) {
            return undefined
        }
        const keyword = new URLSearchParams(location.search)
            .get('keyword')
            ?.trim()
        const bvid = selectorFns.bvid(video)
        if (!keyword || typeof bvid !== 'string') {
            return undefined
        }
        // 依次取缓存的各页API数据, pinia首屏数据, 卡片自身vue数据
        // Try the cached API page, then initial Pinia data, then the card's
        // own Vue data.
        const data =
            relativityMap.get(bvid) ??
            toRelativityItem(getFirstPageVideoItem(bvid)) ??
            getCardVideoItem(video)
        if (!data) {
            return undefined
        }
        const relativity = calcVideoRelativity(
            keyword,
            data.title,
            data.description,
            data.author,
            data.tag.split(',').filter(Boolean),
            data.hit_columns,
        )
        return relativity === undefined ? undefined : relativity * 100
    },
    uploader: (video: HTMLElement): SelectorResult => {
        return (
            video
                .querySelector('.bili-video-card__info--author')
                ?.textContent?.trim() ||
            video
                .closest('.user-list')
                ?.querySelector('.user-name')
                ?.textContent?.trim()
        )
    },
    uploaderCard: (userCard: HTMLElement): SelectorResult => {
        return userCard.querySelector('.user-name')?.textContent?.trim()
    },
}

class VideoFilterSearch implements IMainFilter {
    target: HTMLElement | undefined

    // 黑名单
    // Blocklist.
    videoBvidFilter = new VideoBvidFilter()
    videoDurationFilter = new VideoDurationFilter()
    videoTitleFilter = new VideoTitleFilter()
    videoUploaderFilter = new VideoUploaderFilter()
    videoUploaderKeywordFilter = new VideoUploaderKeywordFilter()
    videoRelativityFilter = new VideoRelativityFilter()

    // 白名单
    // Allowlist.
    videoUploaderWhiteFilter = new VideoUploaderWhiteFilter()
    videoTitleWhiteFilter = new VideoTitleWhiteFilter()

    init() {
        // 黑名单
        // Blocklist.
        this.videoBvidFilter.setParam(
            GM_getValue(GM_KEYS.black.bvid.valueKey, []),
        )
        this.videoDurationFilter.setParam(
            GM_getValue(GM_KEYS.black.duration.valueKey, 0),
        )
        this.videoTitleFilter.setParam(
            GM_getValue(GM_KEYS.black.title.valueKey, []),
        )
        this.videoUploaderFilter.setParam(
            GM_getValue(GM_KEYS.black.uploader.valueKey, []),
        )
        this.videoUploaderKeywordFilter.setParam(
            GM_getValue(GM_KEYS.black.uploaderKeyword.valueKey, []),
        )
        this.videoRelativityFilter.setParam(
            GM_getValue(GM_KEYS.black.relativity.valueKey, 15),
        )
        // 白名单
        // Allowlist.
        this.videoUploaderWhiteFilter.setParam(
            GM_getValue(GM_KEYS.white.uploader.valueKey, []),
        )
        this.videoTitleWhiteFilter.setParam(
            GM_getValue(GM_KEYS.white.title.valueKey, []),
        )
    }

    async check(mode?: 'full' | 'incr') {
        if (!this.target) {
            return
        }
        let revertAll = false
        if (!(
            this.videoBvidFilter.isEnable ||
            this.videoDurationFilter.isEnable ||
            this.videoTitleFilter.isEnable ||
            this.videoUploaderFilter.isEnable ||
            this.videoUploaderKeywordFilter.isEnable ||
            this.videoRelativityFilter.isEnable
        )) {
            revertAll = true
        }
        const timer = performance.now()

        // 提取元素
        // Extract elements.
        const selector =
            ':where(.video.search-all-list, .search-page-video) ' +
            '.video-list > div'
        const cardSelector = `.user-list .video-list-item`
        const videos = [
            ...this.target.querySelectorAll<HTMLElement>(selector),
            ...document.querySelectorAll<HTMLElement>(cardSelector),
        ]

        if (!videos.length) {
            return
        }
        if (revertAll) {
            videos.forEach((v) => showEle(v, 'sign'))
            return
        }

        if (config.isDebugMode) {
            videos.forEach((v) => {
                logger.debug(
                    [
                        `VideoFilterSearch`,
                        `bvid: ${selectorFns.bvid(v)}`,
                        `duration: ${selectorFns.duration(v)}`,
                        `title: ${selectorFns.title(v)}`,
                        `uploader: ${selectorFns.uploader(v)}`,
                        `relativity: ${selectorFns.relativity(v)}`,
                    ].join('\n'),
                )
            })
        }

        // 构建黑白检测任务
        // Build blocklist and allowlist checks.
        const blackPairs: SubFilterPair[] = []
        this.videoDurationFilter.isEnable &&
            blackPairs.push([this.videoDurationFilter, selectorFns.duration])
        this.videoTitleFilter.isEnable &&
            blackPairs.push([this.videoTitleFilter, selectorFns.title])
        this.videoUploaderFilter.isEnable &&
            blackPairs.push([this.videoUploaderFilter, selectorFns.uploader])
        this.videoUploaderKeywordFilter.isEnable &&
            blackPairs.push([
                this.videoUploaderKeywordFilter,
                selectorFns.uploader,
            ])
        this.videoRelativityFilter.isEnable &&
            blackPairs.push([
                this.videoRelativityFilter,
                selectorFns.relativity,
            ])

        const whitePairs: SubFilterPair[] = []
        this.videoUploaderWhiteFilter.isEnable &&
            whitePairs.push([
                this.videoUploaderWhiteFilter,
                selectorFns.uploader,
            ])
        this.videoTitleWhiteFilter.isEnable &&
            whitePairs.push([this.videoTitleWhiteFilter, selectorFns.title])

        const forceBlackPairs: SubFilterPair[] = []
        this.videoBvidFilter.isEnable &&
            forceBlackPairs.push([this.videoBvidFilter, selectorFns.bvid])

        // 检测
        // Run checks.
        const blackIdxSet = await coreCheck(
            videos,
            true,
            'sign',
            blackPairs,
            whitePairs,
            forceBlackPairs,
        )
        const time = (performance.now() - timer).toFixed(1)
        logger.debug(
            `VideoFilterSearch hide ${blackIdxSet.size} ` +
                `in ${videos.length} videos, ` +
                `mode=${mode}, time=${time}`,
        )
    }

    // 类似上面的check方法
    // Similar to the check method above.
    async checkUserCards(mode?: 'full' | 'incr') {
        if (!this.target) {
            return
        }

        const timer = performance.now()
        // 此元素应该至多一个，命名看上去是多个
        // Despite the plural name, there should be at most one matching
        // element.
        const userList =
            this.target.querySelector<HTMLDivElement>('.user-list')
        if (!userList) {
            return
        }
        const userName = userList
            .querySelector<HTMLAnchorElement>('a.user-name')
            ?.textContent?.trim()
        if (!userName) {
            return
        }
        if (
            !this.videoUploaderFilter.isEnable &&
            !this.videoUploaderKeywordFilter.isEnable &&
            !this.videoUploaderWhiteFilter.isEnable
        ) {
            showEle(userList, 'sign')
            return
        }

        if (config.isDebugMode) {
            logger.debug(
                [`VideoFilterSearchUserCard`, `uploader: ${userName}`].join(
                    '\n',
                ),
            )
        }

        const blackPairs: SubFilterPair[] = []
        this.videoUploaderFilter.isEnable &&
            blackPairs.push([
                this.videoUploaderFilter,
                selectorFns.uploaderCard,
            ])
        this.videoUploaderKeywordFilter.isEnable &&
            blackPairs.push([
                this.videoUploaderKeywordFilter,
                selectorFns.uploaderCard,
            ])

        const whitePairs: SubFilterPair[] = []
        this.videoUploaderWhiteFilter.isEnable &&
            whitePairs.push([
                this.videoUploaderWhiteFilter,
                selectorFns.uploaderCard,
            ])

        const blackIdxSet = await coreCheck(
            [userList],
            true,
            'sign',
            blackPairs,
            whitePairs,
        )
        const time = (performance.now() - timer).toFixed(1)
        logger.debug(
            `VideoFilterSearchUserCard hide ${blackIdxSet.size} in user-list, ` +
                `mode=${mode}, time=${time}`,
        )
    }

    checkFull() {
        // 用户卡片检测（搜索页的 div.user-list）
        // Check user cards in div.user-list on the search page.
        this.checkUserCards('full').catch((err) => {
            logger.error('VideoFilterSearch checkUserList error', err)
        })
        // 搜索页视频列表检测
        // Check the video list on the search page.
        this.check('full').catch((err) => {
            logger.error('VideoFilterSearch check full error', err)
        })
    }

    // checkIncr() {
    //     this.check('incr')
    //         .catch((err) => {
    //             logger.error('VideoFilterSearch check incr error', err)
    //         })
    // }

    observe() {
        waitForEle(
            document,
            '.search-layout',
            (node: HTMLElement): boolean => {
                return node.className.includes('search-layout')
            },
        ).then((ele) => {
            if (!ele) {
                return
            }

            logger.debug('VideoFilterSearch target appear')
            this.target = ele
            this.checkFull()

            new MutationObserver(() => {
                this.checkFull() // 搜索页始终全量check
                // Always fully rescan the search page.
            }).observe(this.target, { childList: true, subtree: true })
        })
    }
}

//==================================================================================================

const mainFilter = new VideoFilterSearch()

export const videoFilterSearchEntry = async () => {
    mainFilter.init()
    mainFilter.observe()
}

export const videoFilterSearchGroups: Group[] = [
    {
        name: '搜索结果相关性过滤',
        items: [
            {
                type: 'switch',
                id: GM_KEYS.black.relativity.statusKey,
                name: '启用 相关性过滤（实验功能）',
                description: [
                    '不稳定功能，刷新生效',
                    '保留搜索命中项，未命中时按相似度筛查',
                    '有遗漏或误伤，有可能过滤整页视频',
                    '页码 >=2 时刷新网页会失效',
                ],
                defaultEnable: false,
                noStyle: true,
                enableFn: () => {
                    relativityHookEnabled = true
                    registerRelativityFetchHook()
                    mainFilter.videoRelativityFilter.enable()
                    mainFilter.checkFull()
                },
                disableFn: () => {
                    relativityHookEnabled = false
                    relativityMap.clear()
                    mainFilter.videoRelativityFilter.disable()
                    mainFilter.checkFull()
                },
            },
            {
                type: 'number',
                id: GM_KEYS.black.relativity.valueKey,
                name: '相关度阈值百分比',
                description: ['非线性，15% 能过滤掉多数不相关视频'],
                noStyle: true,
                minValue: 0,
                maxValue: 100,
                step: 1,
                defaultValue: 15,
                disableValue: -1,
                addonText: '%',
                fn: (value: number) => {
                    mainFilter.videoRelativityFilter.setParam(value)
                    mainFilter.checkFull()
                },
            },
        ],
    },
    {
        name: '时长过滤',
        items: [
            {
                type: 'switch',
                id: GM_KEYS.black.duration.statusKey,
                name: '启用 时长过滤',
                noStyle: true,
                enableFn: () => {
                    mainFilter.videoDurationFilter.enable()
                    mainFilter.checkFull()
                },
                disableFn: () => {
                    mainFilter.videoDurationFilter.disable()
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
                    mainFilter.videoDurationFilter.setParam(value)
                    mainFilter.checkFull()
                },
            },
        ],
    },
    {
        name: 'UP主过滤',
        items: [
            {
                type: 'switch',
                id: GM_KEYS.black.uploader.statusKey,
                name: '启用 UP主过滤 (右键单击UP主)',
                defaultEnable: true,
                noStyle: true,
                enableFn: () => {
                    mainFilter.videoUploaderFilter.enable()
                    mainFilter.checkFull()
                },
                disableFn: () => {
                    mainFilter.videoUploaderFilter.disable()
                    mainFilter.checkFull()
                },
            },
            {
                type: 'editor',
                id: GM_KEYS.black.uploader.valueKey,
                name: '编辑 UP主黑名单',
                description: ['右键屏蔽的UP主会出现在首行'],
                editorTitle: 'UP主 黑名单',
                editorDescription: ['每行一个UP主昵称，保存时自动去重'],
                saveFn: async () => {
                    mainFilter.videoUploaderFilter.setParam(
                        GM_getValue(GM_KEYS.black.uploader.valueKey, []),
                    )
                    mainFilter.checkFull()
                },
            },
            {
                type: 'switch',
                id: GM_KEYS.black.uploaderKeyword.statusKey,
                name: '启用 UP主昵称关键词过滤',
                noStyle: true,
                enableFn: () => {
                    mainFilter.videoUploaderKeywordFilter.enable()
                    mainFilter.checkFull()
                },
                disableFn: () => {
                    mainFilter.videoUploaderKeywordFilter.disable()
                    mainFilter.checkFull()
                },
            },
            {
                type: 'editor',
                id: GM_KEYS.black.uploaderKeyword.valueKey,
                name: '编辑 UP主昵称关键词黑名单',
                editorTitle: 'UP主昵称关键词 黑名单',
                editorDescription: [
                    '每行一个关键词或正则，不区分大小写、全半角',
                    '请勿使用过于激进的关键词或正则',
                    '正则默认 ius 模式，无需 flag，语法：/abc|\\d+/',
                ],
                saveFn: async () => {
                    mainFilter.videoUploaderKeywordFilter.setParam(
                        GM_getValue(
                            GM_KEYS.black.uploaderKeyword.valueKey,
                            [],
                        ),
                    )
                    mainFilter.checkFull()
                },
            },
        ],
    },
    {
        name: '标题关键词过滤',
        items: [
            {
                type: 'switch',
                id: GM_KEYS.black.title.statusKey,
                name: '启用 标题关键词过滤',
                noStyle: true,
                enableFn: () => {
                    mainFilter.videoTitleFilter.enable()
                    mainFilter.checkFull()
                },
                disableFn: () => {
                    mainFilter.videoTitleFilter.disable()
                    mainFilter.checkFull()
                },
            },
            {
                type: 'editor',
                id: GM_KEYS.black.title.valueKey,
                name: '编辑 标题关键词黑名单',
                editorTitle: '标题关键词 黑名单',
                editorDescription: [
                    '每行一个关键词或正则，不区分大小写、全半角',
                    '请勿使用过于激进的关键词或正则',
                    '正则默认 ius 模式，无需 flag，语法：/abc|\\d+/',
                ],
                saveFn: async () => {
                    mainFilter.videoTitleFilter.setParam(
                        GM_getValue(GM_KEYS.black.title.valueKey, []),
                    )
                    mainFilter.checkFull()
                },
            },
        ],
    },
    {
        name: 'BV号过滤',
        items: [
            {
                type: 'switch',
                id: GM_KEYS.black.bvid.statusKey,
                name: '启用 BV号过滤 (右键单击标题)',
                noStyle: true,
                enableFn: () => {
                    mainFilter.videoBvidFilter.enable()
                    mainFilter.checkFull()
                },
                disableFn: () => {
                    mainFilter.videoBvidFilter.disable()
                    mainFilter.checkFull()
                },
            },
            {
                type: 'editor',
                id: GM_KEYS.black.bvid.valueKey,
                name: '编辑 BV号黑名单',
                description: ['右键屏蔽的BV号会出现在首行'],
                editorTitle: 'BV号 黑名单',
                editorDescription: ['每行一个BV号，保存时自动去重'],
                saveFn: async () => {
                    mainFilter.videoBvidFilter.setParam(
                        GM_getValue(GM_KEYS.black.bvid.valueKey, []),
                    )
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
                id: GM_KEYS.white.uploader.statusKey,
                name: '启用 UP主白名单 (右键单击UP主)',
                defaultEnable: true,
                noStyle: true,
                enableFn: () => {
                    mainFilter.videoUploaderWhiteFilter.enable()
                    mainFilter.checkFull()
                },
                disableFn: () => {
                    mainFilter.videoUploaderWhiteFilter.disable()
                    mainFilter.checkFull()
                },
            },
            {
                type: 'editor',
                id: GM_KEYS.white.uploader.valueKey,
                name: '编辑 UP主白名单',
                editorTitle: 'UP主 白名单',
                editorDescription: ['每行一个UP主昵称，保存时自动去重'],
                saveFn: async () => {
                    mainFilter.videoUploaderWhiteFilter.setParam(
                        GM_getValue(GM_KEYS.white.uploader.valueKey, []),
                    )
                    mainFilter.checkFull()
                },
            },
            {
                type: 'switch',
                id: GM_KEYS.white.title.statusKey,
                name: '启用 标题关键词白名单',
                noStyle: true,
                enableFn: () => {
                    mainFilter.videoTitleWhiteFilter.enable()
                    mainFilter.checkFull()
                },
                disableFn: () => {
                    mainFilter.videoTitleWhiteFilter.disable()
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
                    mainFilter.videoTitleWhiteFilter.setParam(
                        GM_getValue(GM_KEYS.white.title.valueKey, []),
                    )
                    mainFilter.checkFull()
                },
            },
        ],
    },
]

// 右键菜单handler
// Context menu handler.
export const videoFilterSearchHandler: ContextMenuTargetHandler = (
    target: HTMLElement,
): FilterContextMenu[] => {
    if (!isPageSearch()) {
        return []
    }

    const menus: FilterContextMenu[] = []
    // UP主
    // Video creator.
    if (target.closest('.bili-video-card__info--owner')) {
        const uploader = target
            .closest('.bili-video-card__info--owner')
            ?.querySelector('.bili-video-card__info--author')
            ?.textContent?.trim()
        const url = target
            .closest<HTMLAnchorElement>('.bili-video-card__info--owner')
            ?.href.trim()
        const spaceUrl = url?.match(/space\.bilibili\.com\/\d+/)?.[0]

        if (uploader) {
            if (mainFilter.videoUploaderFilter.isEnable) {
                menus.push({
                    name: '屏蔽UP主：',
                    subject: uploader,
                    fn: async () => {
                        try {
                            mainFilter.videoUploaderFilter.addParam(uploader)
                            mainFilter.checkFull()
                            const arr: string[] = GM_getValue(
                                GM_KEYS.black.uploader.valueKey,
                                [],
                            )
                            arr.unshift(uploader)
                            GM_setValue(
                                GM_KEYS.black.uploader.valueKey,
                                uniq(arr),
                            )
                        } catch (err) {
                            logger.error(
                                'videoFilterSearchHandler add uploader ' +
                                    `${uploader} failed`,
                                err,
                            )
                        }
                    },
                })
            }
            if (mainFilter.videoUploaderWhiteFilter.isEnable) {
                menus.push({
                    name: `将UP主加入白名单`,
                    fn: async () => {
                        try {
                            mainFilter.videoUploaderWhiteFilter.addParam(
                                uploader,
                            )
                            mainFilter.checkFull()
                            const arr: string[] = GM_getValue(
                                GM_KEYS.white.uploader.valueKey,
                                [],
                            )
                            arr.unshift(uploader)
                            GM_setValue(
                                GM_KEYS.white.uploader.valueKey,
                                uniq(arr),
                            )
                        } catch (err) {
                            logger.error(
                                'videoFilterSearchHandler add white uploader ' +
                                    `${uploader} failed`,
                                err,
                            )
                        }
                    },
                })
            }
        }
        if (
            spaceUrl &&
            (mainFilter.videoUploaderFilter.isEnable ||
                mainFilter.videoUploaderWhiteFilter.isEnable)
        ) {
            menus.push({
                name: `复制主页链接`,
                fn: () => navigator.clipboard.writeText(`https://${spaceUrl}`),
            })
        }
    }

    // 搜索页同名用户卡片
    // User cards matching the search term.
    if (target.closest('div.user-list .info-card')) {
        const userList = target.closest('div.user-list')
        const userAnchor =
            userList?.querySelector<HTMLAnchorElement>('a.user-name')
        const uploader = userAnchor?.textContent?.trim()
        const url = userAnchor?.href.trim()
        const spaceUrl = url?.match(/space\.bilibili\.com\/\d+/)?.[0]

        if (uploader) {
            if (mainFilter.videoUploaderFilter.isEnable) {
                menus.push({
                    name: '屏蔽UP主：',
                    subject: uploader,
                    fn: async () => {
                        try {
                            mainFilter.videoUploaderFilter.addParam(uploader)
                            mainFilter.checkFull()
                            const arr: string[] = GM_getValue(
                                GM_KEYS.black.uploader.valueKey,
                                [],
                            )
                            arr.unshift(uploader)
                            GM_setValue(
                                GM_KEYS.black.uploader.valueKey,
                                uniq(arr),
                            )
                        } catch (err) {
                            logger.error(
                                'videoFilterSearchHandler add uploader ' +
                                    `${uploader} failed`,
                                err,
                            )
                        }
                    },
                })
            }
            if (mainFilter.videoUploaderWhiteFilter.isEnable) {
                menus.push({
                    name: `将UP主加入白名单`,
                    fn: async () => {
                        try {
                            mainFilter.videoUploaderWhiteFilter.addParam(
                                uploader,
                            )
                            mainFilter.checkFull()
                            const arr: string[] = GM_getValue(
                                GM_KEYS.white.uploader.valueKey,
                                [],
                            )
                            arr.unshift(uploader)
                            GM_setValue(
                                GM_KEYS.white.uploader.valueKey,
                                uniq(arr),
                            )
                        } catch (err) {
                            logger.error(
                                'videoFilterSearchHandler add white uploader ' +
                                    `${uploader} failed`,
                                err,
                            )
                        }
                    },
                })
            }
        }
        if (
            spaceUrl &&
            (mainFilter.videoUploaderFilter.isEnable ||
                mainFilter.videoUploaderWhiteFilter.isEnable)
        ) {
            menus.push({
                name: `复制主页链接`,
                fn: () => navigator.clipboard.writeText(`https://${spaceUrl}`),
            })
        }
    }

    // BVID
    if (
        target.classList.contains('bili-video-card__info--tit') ||
        target.closest('.bili-video-card__info--tit')
    ) {
        const url = (target.closest('a') as HTMLAnchorElement)?.href
        if (url && mainFilter.videoBvidFilter.isEnable) {
            const bvid = matchBvid(url)
            if (bvid) {
                menus.push({
                    name: '屏蔽视频 ',
                    subject: bvid,
                    fn: async () => {
                        try {
                            mainFilter.videoBvidFilter.addParam(bvid)
                            mainFilter.checkFull()
                            const arr: string[] = GM_getValue(
                                GM_KEYS.black.bvid.valueKey,
                                [],
                            )
                            arr.unshift(bvid)
                            GM_setValue(GM_KEYS.black.bvid.valueKey, uniq(arr))
                        } catch (err) {
                            logger.error(
                                'videoFilterSearchHandler add bvid ' +
                                    `${bvid} failed`,
                                err,
                            )
                        }
                    },
                })
                menus.push({
                    name: '复制视频链接',
                    fn: () =>
                        navigator.clipboard
                            .writeText(
                                `https://www.bilibili.com/video/${bvid}`,
                            )
                            .catch(() => {}),
                })
            }
        }
    }
    return menus
}

// vi: set shiftwidth=4 tabstop=4 expandtab:
