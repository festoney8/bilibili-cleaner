import { Item } from '@/types/item'
import {
    getPathname,
    isPageBangumi,
    isPageChannel,
    isPageDynamic,
    isPageFestival,
    isPageHomepage,
    isPageLive,
    isPagePlaylist,
    isPagePopular,
    isPageSearch,
    isPageSpace,
    isPageVideo,
    isPageWatchlater,
} from '@/utils/pageType'
import URLHandlerInstance from '@/utils/urlHandler'

export const commonBasicItems: Item[] = [
    {
        type: 'switch',
        id: 'border-radius',
        name: '页面直角化，去除圆角',
        // 根据当前页面选定attribute name
        attrName: ((): string | undefined => {
            if (isPageDynamic()) {
                return 'border-radius-dynamic'
            }
            if (isPageLive()) {
                return 'border-radius-live'
            }
            if (isPageSearch()) {
                return 'border-radius-search'
            }
            if (isPageVideo() || isPagePlaylist()) {
                return 'border-radius-video'
            }
            if (isPageBangumi()) {
                return 'border-radius-bangumi'
            }
            if (isPageHomepage()) {
                return 'border-radius-homepage'
            }
            if (isPagePopular()) {
                return 'border-radius-popular'
            }
            if (isPageSpace()) {
                return 'border-radius-space'
            }
            if (isPageChannel()) {
                return 'border-radius-channel'
            }
            return undefined
        })(),
    },
    {
        type: 'switch',
        id: 'beauty-scrollbar',
        name: '美化页面滚动条',
        description: ['适用于旧版本浏览器'],
    },
    {
        type: 'switch',
        id: 'hide-watchlater-button',
        name: '隐藏 视频卡片 稍后再看按钮',
    },
    {
        type: 'switch',
        id: 'url-cleaner',
        name: 'URL参数净化',
        description: ['给 UP 充电时若报错，尝试关闭本功能并刷新'],
        defaultEnable: true,
        noStyle: true,
        /**
         * URL净化，移除query string中的跟踪参数/无用参数
         * 净化掉vd_source参数会导致充电窗口载入失败
         */
        enableFn: async () => {
            const cleanParams = (url: string): string => {
                try {
                    const urlObj = new URL(url)
                    const pathname = getPathname(urlObj.pathname)
                    // 直播域名各种iframe页面（天选、抽奖）和活动页特殊处理
                    if (urlObj.hostname === 'live.bilibili.com' && /^\/(p\/html|activity|blackboard)/.test(pathname)) {
                        return url
                    }
                    // https://www.bilibili.com/pc/community/copyright 页面过滤
                    if (urlObj.hostname === 'www.bilibili.com' && pathname.startsWith('/pc/community/copyright')) {
                        return url
                    }
                    const keysToRemove = new Set([
                        'from_source',
                        'spm_id_from',
                        'search_source',
                        'vd_source',
                        'unique_k',
                        'is_story_h5',
                        'from_spmid',
                        'share_plat',
                        'share_medium',
                        'share_from',
                        'share_source',
                        'share_tag',
                        'up_id',
                        'timestamp',
                        'mid',
                        'live_from',
                        'launch_id',
                        'session_id',
                        'share_session_id',
                        'broadcast_type',
                        'is_room_feed',
                        'spmid',
                        'plat_id',
                        'goto',
                        'report_flow_data',
                        'trackid',
                        'live_form',
                        'track_id',
                        'from',
                        'visit_id',
                        'extra_jump_from',
                        'buvid',
                    ])
                    // video page new params
                    if (isPageVideo()) {
                        keysToRemove.add('image_material_id')
                        keysToRemove.add('creative_id')
                        keysToRemove.add('biz_extra')
                        keysToRemove.add('title_encode')
                        keysToRemove.add('caid')
                        keysToRemove.add('resource_id')
                        keysToRemove.add('source_id')
                        keysToRemove.add('request_id')
                        keysToRemove.add('title_material_id')
                        keysToRemove.add('linked_creative_id')
                        keysToRemove.add('bbid')
                        keysToRemove.add('ts')
                        keysToRemove.add('-Arouter')
                        keysToRemove.add('wxfid')
                        keysToRemove.add('share_times')
                    }
                    // watchlater page new params
                    if (isPageWatchlater()) {
                        keysToRemove.add('watchlater_cfg')
                    }
                    if (isPageSearch()) {
                        keysToRemove.add('vt')
                    }
                    if (isPageLive()) {
                        keysToRemove.add('bbid')
                        keysToRemove.add('ts')
                        keysToRemove.add('hotRank')
                        keysToRemove.add('popular_rank')
                    }
                    const params = new URLSearchParams(urlObj.search)

                    const temp = []
                    for (const k of params.keys()) {
                        keysToRemove.has(k) && temp.push(k)
                    }
                    for (const k of temp) {
                        params.delete(k)
                    }
                    params.get('p') === '1' && params.delete('p')

                    urlObj.search = params.toString().replace(/\/$/, '')
                    return urlObj.toString()
                } catch {
                    return url
                }
            }
            URLHandlerInstance.cleanFnArr.push(cleanParams)
            URLHandlerInstance.clean()
        },
    },
    {
        type: 'switch',
        id: 'hide-footer',
        name: '隐藏 页底footer',
        defaultEnable: true,
    },
    {
        type: 'switch',
        id: 'common-unify-font',
        name: '统一全站字体',
        defaultEnable: true,
        attrName: ((): string | undefined => {
            if (isPageLive()) {
                return 'common-unify-font-live'
            }
            if (isPageDynamic()) {
                return 'common-unify-font-dynamic'
            }
            if (isPagePopular()) {
                return 'common-unify-font-popular'
            }
            if (isPageWatchlater()) {
                return 'common-unify-font-watchlater'
            }
            if (isPageSpace()) {
                return 'common-unify-font-space'
            }
            if (isPageFestival()) {
                return 'common-unify-font-festival'
            }
            return undefined
        })(),
        description: ['让全站字体与首页字体一致', '生效页面：动态、直播、热门、稍后再看'],
    },
]
