const href = location.href
const host = location.host
// 海外用户会被bilibili跳转到 www.bilibili.com/en 或www.bilibili.com/zh-Hans,
// Bilibili redirects overseas users to www.bilibili.com/en or
// www.bilibili.com/zh-Hans.
// 将这些内容加入适配
// Add support for these elements.
const pathname =
    location.pathname.replace(/^\/(?:en|zh-Hans)(?=\/|$)/, '') || '/'

const currPage = (): string => {
    // Homepage
    if (
        host === 'www.bilibili.com' &&
        ['/', '/index.html'].includes(pathname)
    ) {
        return 'homepage'
    }

    // Video page
    if (host === 'www.bilibili.com' && pathname.startsWith('/video/')) {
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
    // New category page.
    if (href.includes('bilibili.com/c/')) {
        return 'channel'
    }
    // 拜年祭等活动播放页
    // Event watch pages, such as the New Year Gala.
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

// vi: set shiftwidth=4 tabstop=4 expandtab:
