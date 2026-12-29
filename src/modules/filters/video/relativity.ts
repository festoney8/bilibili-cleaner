import { unsafeWindow } from '$'
import fetchHook from '@/utils/fetch'
import { logger } from '@/utils/logger'
import { calcVideoRelativity } from '@/utils/tool'

// 相似度筛选所需字段
interface RelativityItem {
    title: string
    description: string
    author: string
    tag: string
    hit_columns?: unknown
}

type SearchResult = Partial<RelativityItem> & { bvid?: string }
interface SearchWindow extends Window {
    __pinia?: {
        searchResponse?: { searchAllResponse?: { result?: { result_type: string; data?: SearchResult[] }[] } }
    }
}
interface SearchCard extends HTMLElement {
    __VUE__?: { props?: { info?: { title?: string; description?: string; author?: { name?: string } } } }[]
}

// 提取相似度筛选所需字段
const toRelativityItem = (data?: SearchResult): RelativityItem | undefined => {
    if (typeof data?.bvid !== 'string' || !data.bvid) {
        return undefined
    }
    return {
        // 标题去除搜索高亮em标签
        title: typeof data.title === 'string' ? data.title.replace(/<[^>]+>/g, '') : '',
        description: typeof data.description === 'string' ? data.description : '',
        author: typeof data.author === 'string' ? data.author : '',
        tag: typeof data.tag === 'string' ? data.tag : '',
        hit_columns: data.hit_columns,
    }
}

// 用map按bvid缓存视频搜索API返回的原始数据
const relativityMap = new Map<string, RelativityItem>()

// 相关性过滤开关状态, 关闭时钩子不解析响应
let relativityHookEnabled = false

// 拦截搜索API响应, 每次翻页更新map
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
            const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
            const method = (init?.method ?? 'GET').toUpperCase()
            if (method !== 'GET' || !url.includes('api.bilibili.com') || !url.includes('/search/type')) {
                return
            }
            const searchType = new URL(url, location.origin).searchParams.get('search_type')
            if (searchType !== 'video') {
                return
            }
            const json = await resp?.clone().json()
            const result = json?.data?.result
            if (!Array.isArray(result)) {
                return
            }
            result.forEach((item: SearchResult) => {
                const relativityItem = toRelativityItem(item)
                if (relativityItem && item.bvid) {
                    relativityMap.set(item.bvid, relativityItem)
                }
            })
            logger.debug(`VideoFilterSearch relativityMap updated, size=${relativityMap.size}`)
        } catch (err) {
            logger.error('VideoFilterSearch relativity fetch hook error', err)
        }
    })
}

// 首屏数据不经过翻页API, 从pinia中取result_type为video的部分
const getFirstPageVideoItem = (bvid: string): SearchResult | undefined => {
    const result = (unsafeWindow as SearchWindow).__pinia?.searchResponse?.searchAllResponse?.result
    if (!Array.isArray(result)) {
        return undefined
    }
    for (let i = result.length - 1; i >= 0; i--) {
        const data = result[i]?.data
        if (result[i]?.result_type === 'video' && Array.isArray(data)) {
            return data.find((item) => item?.bvid === bvid)
        }
    }
    return undefined
}

// 卡片元素自身的vue实例兜底, 字段结构与API不同: 作者为对象取name, tag与hit_columns为空
const getCardVideoItem = (video: HTMLElement): RelativityItem | undefined => {
    const info = video.querySelector<SearchCard>('.bili-video-card')?.__VUE__?.[0]?.props?.info
    if (!info || typeof info !== 'object') {
        return undefined
    }
    return {
        title: typeof info.title === 'string' ? info.title : '',
        description: typeof info.description === 'string' ? info.description : '',
        author: typeof info.author?.name === 'string' ? info.author.name : '',
        tag: '',
        hit_columns: [],
    }
}

export function setRelativity(enabled: boolean) {
    relativityHookEnabled = enabled
    if (enabled) registerRelativityFetchHook()
    else relativityMap.clear()
}

export function getRelativity(video: HTMLElement, bvid?: string) {
    if (video.closest('.user-list')) {
        return undefined
    }
    const keyword = new URLSearchParams(location.search).get('keyword')?.trim()

    if (!keyword || typeof bvid !== 'string') {
        return undefined
    }
    // 依次取缓存的各页API数据, pinia首屏数据, 卡片自身vue数据
    const data = relativityMap.get(bvid) ?? toRelativityItem(getFirstPageVideoItem(bvid)) ?? getCardVideoItem(video)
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
}
