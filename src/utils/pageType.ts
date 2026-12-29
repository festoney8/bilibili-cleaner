export const LANG_CODES = [
    'en',
    'th',
    'vi',
    'id',
    'ja',
    'zh-Hant',
    'zh-Hans',
    'ar',
    'pt',
    'es',
    'tr',
    'ru',
    'ms',
] as const
export type LangCode = (typeof LANG_CODES)[number]

const langRE = new RegExp(`^/(${LANG_CODES.join('|')})(?=/|$)`)

// 只识别路径开头的完整语言代码，原版网址返回 undefined
export const getLangCode = (pathname = location.pathname): LangCode | undefined => {
    return langRE.exec(pathname)?.[1] as LangCode | undefined
}

export const getPathname = (pathname = location.pathname): string => {
    return pathname.replace(langRE, '') || '/'
}

// 为无语言前缀的绝对路径添加来源网址的语言前缀
export const withLang = (pathname: string, source = location.pathname): string => {
    return (langRE.exec(source)?.[0] ?? '') + pathname
}

const host = location.host
const pathname = getPathname()
const href = location.origin + pathname

const currPage = (): string => {
    if (href.startsWith('https://www.bilibili.com') && ['/index.html', '/'].includes(pathname)) {
        return 'homepage'
    }
    if (href.includes('bilibili.com/video/')) {
        return 'video'
    }
    if (href.includes('bilibili.com/v/popular/')) {
        return 'popular'
    }
    if (host === 'search.bilibili.com') {
        return 'search'
    }
    if (
        host === 't.bilibili.com' ||
        href.includes('bilibili.com/opus/') ||
        href.includes('bilibili.com/v/topic/detail')
    ) {
        return 'dynamic'
    }
    if (host === 'live.bilibili.com') {
        return 'live'
    }
    if (href.includes('bilibili.com/bangumi/play/')) {
        return 'bangumi'
    }
    if (href.includes('bilibili.com/list/')) {
        return 'playlist'
    }
    if (host === 'space.bilibili.com') {
        return 'space'
    }
    if (host === 'message.bilibili.com') {
        return 'message'
    }
    // 新版分区
    if (href.includes('bilibili.com/c/')) {
        return 'channel'
    }
    // 拜年祭等活动播放页
    if (/www\.bilibili\.com\/festival\//.test(href)) {
        return 'festival'
    }
    if (href.includes('bilibili.com/watchlater')) {
        return 'watchlater'
    }
    return ''
}

const ans = currPage()

export const isPageHomepage = () => ans === 'homepage'
export const isPageVideo = () => ans === 'video'
export const isPagePopular = () => ans === 'popular'
export const isPageSearch = () => ans === 'search'
export const isPageDynamic = () => ans === 'dynamic'
export const isPageLive = () => ans === 'live'
export const isPageBangumi = () => ans === 'bangumi'
export const isPagePlaylist = () => ans === 'playlist'
export const isPageFestival = () => ans === 'festival'
export const isPageChannel = () => ans === 'channel'
export const isPageSpace = () => ans === 'space'
export const isPageWatchlater = () => ans === 'watchlater'
export const isPageMessage = () => ans === 'message'

export const isCommentPage = () =>
    isPageVideo() || isPageBangumi() || isPagePlaylist() || isPageDynamic() || isPageSpace() || isPageFestival()
