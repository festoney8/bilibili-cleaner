import { ContextMenuTargetHandler, FilterContextMenu } from '@/types/filter'
import { createFilter, Selectors } from '../../core/filter'
import { cards, observeList, waitForList } from '../../shared/dom'
import { globalKeys } from '../../shared/gmKeys'
import { bvidMenus, uploaderMenus } from '../contextMenu'
import { createVideoRules } from '../rules'
import { createVideoPanel } from '../settings'
import { Video } from '../types'
import { isPageHomepage } from '@/utils/pageType'
import { convertDateToDays, convertTimeToSec, matchBvid } from '@/utils/tool'

const keys = {
    duration: { statusKey: 'homepage-duration-filter-status', valueKey: globalKeys.duration },
    views: { statusKey: 'homepage-views-filter-status', valueKey: globalKeys.views },
    uploader: { statusKey: 'homepage-uploader-filter-status', valueKey: globalKeys.uploader },
    uploaderKeyword: { statusKey: 'homepage-uploader-keyword-filter-status', valueKey: globalKeys.uploaderKeyword },
    bvid: { statusKey: 'homepage-bvid-filter-status', valueKey: globalKeys.bvid },
    pubdate: { statusKey: 'homepage-pubdate-filter-status', valueKey: globalKeys.pubdate },
    title: { statusKey: 'homepage-title-keyword-filter-status', valueKey: globalKeys.title },
    uploaderWhite: { statusKey: 'homepage-uploader-whitelist-filter-status', valueKey: globalKeys.uploaderWhite },
    titleWhite: { statusKey: 'homepage-title-keyword-whitelist-filter-status', valueKey: globalKeys.titleWhite },
    isFollow: { statusKey: 'homepage-following-whitelist-filter-status' },
}

const selectors: Selectors<Video> = {
    duration: (video) => {
        const duration = video.querySelector('.bili-video-card__stats__duration')?.textContent?.trim()
        return duration ? convertTimeToSec(duration) : undefined
    },
    views: (video) => {
        const text = video.querySelector('.bili-video-card__stats--text')?.textContent?.trim()
        if (text) {
            if (/\d+(?:\.\d+)?万/.test(text)) {
                return parseFloat(text.replace('万', '')) * 10000
            }
            if (/^\d+$/.test(text)) {
                return parseFloat(text)
            }
        }
        return undefined
    },
    title: (video) => video.querySelector('.bili-video-card__info--tit a')?.textContent?.trim(),
    pubdate: (video) => {
        const pubdate = video.querySelector('.bili-video-card__info--date')?.textContent?.trim()
        return pubdate ? convertDateToDays(pubdate) : undefined
    },
    bvid: (video) => {
        const href =
            video.querySelector('.bili-video-card__info--tit a')?.getAttribute('href') ||
            video.querySelector('.bili-video-card__image--link')?.getAttribute('href')
        return (href && matchBvid(href)) ?? undefined
    },
    uploader: (video) => video.querySelector('.bili-video-card__info--author')?.textContent?.trim(),
    isFollow: (video) => video.querySelector('.bili-video-card__info--icon-text')?.textContent?.trim() === '已关注',
}

const rules = createVideoRules()
let target: HTMLElement | null = null
const refresh = createFilter<Video>({
    name: 'VideoFilterHomepage',
    selectors,
    rules: {
        black: [rules.duration, rules.views, rules.title, rules.pubdate, rules.uploader, rules.uploaderKeyword],
        white: [rules.uploaderWhite, rules.titleWhite, rules.isFollow],
        forceBlack: [rules.bvid],
    },
    collect: (mode) =>
        target ? cards(target, `:scope > :is(.feed-card, .bili-video-card.is-rcmd, .bili-feed-card)`, mode) : [],
})

const panel = createVideoPanel(rules, refresh)
export const videoFilterHomepageGroups = [
    panel.duration(keys.duration),
    panel.uploader(keys.uploader, keys.uploaderKeyword),
    panel.title(keys.title),
    panel.bvid(keys.bvid),
    panel.pubdate(keys.pubdate),
    panel.views(keys.views),
    panel.whitelist(keys.titleWhite, keys.uploaderWhite, keys.isFollow),
]

export const videoFilterHomepageEntry = async () => {
    panel.init()
    target = await waitForList('.container')
    if (target) observeList(target, refresh, 'incr', false)
}

export const videoFilterHomepageHandler: ContextMenuTargetHandler = (target: HTMLElement): FilterContextMenu[] => {
    if (!isPageHomepage()) {
        return []
    }

    const menus: FilterContextMenu[] = []
    // UP主
    if (target.closest('.bili-video-card__info--owner')) {
        const uploader = target
            .closest('.bili-video-card__info--owner')
            ?.querySelector('.bili-video-card__info--author')
            ?.textContent?.trim()
        const url = target.closest<HTMLAnchorElement>('.bili-video-card__info--owner')?.href.trim()

        menus.push(...uploaderMenus(rules, keys, refresh, uploader, url))
    }
    // BVID
    if (target instanceof HTMLAnchorElement && target.closest('.bili-video-card__info--tit')) {
        const url = target.closest('.bili-video-card__info--tit')?.querySelector('a')?.href
        menus.push(...bvidMenus(rules, keys, refresh, url))
    }
    return menus
}
