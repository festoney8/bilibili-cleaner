import { Item } from '@src/types/item'
import {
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
} from '@src/utils/pageType'
import URLHandlerInstance from '@src/utils/urlHandler'

function closeLoginPopupOnOutsideClick(event: MouseEvent) {
    // Check whether the feature is enabled
    if (
        !document.documentElement.hasAttribute(
            'common-close-login-popup-on-outside-click',
        )
    ) {
        return
    }

    // Ignore programmatically generated clicks
    if (!event.isTrusted) {
        return
    }

    // Find the login popup
    const popup = document.querySelector<HTMLElement>('.bili-mini-content-wp')

    // Return if the popup does not exist or is hidden
    if (
        !popup ||
        !popup.getClientRects().length ||
        getComputedStyle(popup).visibility === 'hidden'
    ) {
        return
    }

    // Return if the user clicked inside the login popup or CAPTCHA
    if (
        event.composedPath().includes(popup) ||
        event
            .composedPath()
            .some(
                (element) =>
                    element instanceof Element &&
                    element.classList.contains('geetest_box'),
            )
    ) {
        return
    }

    // Find the original close button
    const closeButton = popup.querySelector<HTMLElement>(
        '.bili-mini-close-icon',
    )

    if (!closeButton) {
        return
    }

    // Prevent accidental interaction with the background
    event.preventDefault()
    event.stopPropagation()

    // Close the popup
    closeButton.click()
}

export const commonBasicItems: Item[] = [
    {
        type: 'switch',
        id: 'hide-login-benefits-floatwindow',
        name: '隐藏 登录权益浮窗',
        defaultEnable: false,
    },
    {
        type: 'switch',
        id: 'common-close-login-popup-on-outside-click',
        name: '点击弹窗外部 关闭登录弹窗',
        description: ['点击登录弹窗以外的任意区域即可关闭弹窗'],
        defaultEnable: false,

        enableFnRunAt: 'document-end',

        enableFn: () => {
            document.addEventListener(
                'click',
                closeLoginPopupOnOutsideClick,
                true,
            )
        },
    },
    {
        type: 'switch',
        id: 'border-radius',
        name: '页面直角化，去除圆角',
        // 根据当前页面选定attribute name
        // Select the attribute name for the current page.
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
         * Remove tracking and unused query parameters.
         * 净化掉vd_source参数会导致充电窗口载入失败
         * Removing vd_source prevents the creator support window from loading.
         */
        enableFn: async () => {
            const cleanParams = (url: string): string => {
                try {
                    // 直播域名各种iframe页面（天选、抽奖）和活动页特殊处理
                    // Handle live-site iframes for draws and giveaways, and
                    // event pages, separately.
                    if (
                        url.match(
                            /live\.bilibili\.com\/(p\/html|activity|blackboard)/,
                        )
                    ) {
                        return url
                    }
                    // https://www.bilibili.com/pc/community/copyright 页面过滤
                    // Filter the copyright community page.
                    if (url.match(/bilibili\.com\/pc\/community\/copyright/)) {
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
                    const urlObj = new URL(url)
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
        id: 'common-remove-url-language-prefix',
        name: 'URL语言前缀净化 (实验性)',
        description: [
            '移除 URL 中的 en 或 zh-Hans 语言前缀',
            '支持首页、普通视频页及搜索页面',
            '仅在页面加载完成后执行',
            '同一标签页内，每个路径仅尝试一次，避免循环刷新',
            '关闭开关后可重新尝试净化，已修改的 URL 不会自动恢复',
            '实验性功能，可能影响网站路由',
            '注意：与番剧或影视页面之间前进、后退时，可能出现错误跳转或 404',
            '经常浏览番剧或影视页面的用户不建议启用',
        ],
        defaultEnable: false,
        enableFnRunAt: 'document-end',

        enableFn: () => {
            const cleanLanguagePrefix = () => {
                // 检查开关是否启用
                // Check whether the toggle is enabled.
                if (
                    !document.documentElement.hasAttribute(
                        'common-remove-url-language-prefix',
                    )
                ) {
                    return
                }

                const url = new URL(location.href)

                // 仅处理主站和搜索页面
                // Handle only the main site and search pages.
                if (
                    url.hostname !== 'www.bilibili.com' &&
                    url.hostname !== 'search.bilibili.com'
                ) {
                    return
                }

                // 移除语言前缀
                // Remove the language prefix.
                const cleanPath =
                    url.pathname.replace(/^\/(?:en|zh-Hans)(?=\/|$)/, '') ||
                    '/'

                // URL 无语言前缀
                // The URL has no language prefix.
                if (cleanPath === url.pathname) {
                    return
                }

                // 不修改番剧和影视页面的 URL
                // Preserve series and film URLs.
                if (cleanPath.startsWith('/bangumi/')) {
                    return
                }

                // 判断是否为首页或普通视频页
                // Check whether this is Home or a standard video page.
                const isMainPage =
                    url.hostname === 'www.bilibili.com' &&
                    (cleanPath === '/' || cleanPath.startsWith('/video/'))

                // 判断是否为搜索页面
                // Check whether this is a search page.
                const isSearchPage =
                    url.hostname === 'search.bilibili.com' &&
                    (cleanPath === '/' || /^\/all\/?$/.test(cleanPath))

                // 跳过其他页面
                // Skip other pages.
                if (!isMainPage && !isSearchPage) {
                    return
                }

                // 防止循环刷新
                // Prevent reload loops.
                const key =
                    'cleaner-language-attempt:' + cleanPath.replace(/\/$/, '')

                try {
                    if (sessionStorage.getItem(key)) {
                        return
                    }

                    sessionStorage.setItem(key, '1')

                    url.pathname = cleanPath

                    // 修改地址栏，保留浏览器历史状态
                    // Update the address bar while preserving browser history
                    // state.
                    History.prototype.replaceState.call(
                        history,
                        history.state,
                        '',
                        url.toString(),
                    )
                } catch (error) {
                    console.warn(
                        '[Cleaner] Language prefix removal failed:',
                        error,
                    )
                }
            }

            // 等待页面加载完成
            // Wait for the page to finish loading.
            if (document.readyState === 'complete') {
                cleanLanguagePrefix()
            } else {
                window.addEventListener('load', cleanLanguagePrefix, {
                    once: true,
                })
            }
        },

        disableFn: () => {
            // 清除尝试记录，允许下次启用时重新净化
            // Clear the attempt record so cleanup can run again the next time
            // it is enabled.
            Object.keys(sessionStorage)
                .filter((key) => key.startsWith('cleaner-language-attempt:'))
                .forEach((key) => sessionStorage.removeItem(key))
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
        description: [
            '让全站字体与首页字体一致',
            '生效页面：动态、直播、热门、稍后再看',
        ],
    },
]

// vi: set shiftwidth=4 tabstop=4 expandtab:
