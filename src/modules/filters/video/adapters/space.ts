import { ContextMenuTargetHandler, FilterContextMenu } from '@/types/filter'
import { createFilter, Selectors } from '../../core/filter'
import { observeList, waitForList } from '../../shared/dom'
import { globalKeys } from '../../shared/gmKeys'
import { bvidMenus } from '../contextMenu'
import { createVideoRules } from '../rules'
import { createVideoPanel } from '../settings'
import { Video } from '../types'
import { getPathname, isPageSpace } from '@/utils/pageType'
import { convertTimeToSec, matchBvid } from '@/utils/tool'

const keys = {
    duration: { statusKey: 'space-duration-filter-status', valueKey: globalKeys.duration },
    bvid: { statusKey: 'space-bvid-filter-status', valueKey: globalKeys.bvid },
    title: { statusKey: 'space-title-keyword-filter-status', valueKey: globalKeys.title },
    titleWhite: { statusKey: 'space-title-keyword-whitelist-filter-status', valueKey: globalKeys.titleWhite },
}

const selectors: Selectors<Video> = {
    duration: (video) => {
        const duration =
            video.querySelector('span.length')?.textContent?.trim() ||
            video.querySelector('.bili-cover-card__stats .bili-cover-card__stat:nth-last-child(1)')?.textContent?.trim()
        return duration ? convertTimeToSec(duration) : undefined
    },
    title: (video) => {
        return (
            video.querySelector('a.title')?.textContent?.trim() ||
            video.querySelector('.bili-video-card__title a')?.textContent?.trim()
        )
    },
    bvid: (video) => {
        const href =
            video.querySelector('a.title')?.getAttribute('href')?.trim() ||
            video.querySelector('.bili-video-card__title a')?.getAttribute('href')?.trim()
        return (href && matchBvid(href)) ?? undefined
    },
}

const rules = createVideoRules()
let target: HTMLElement | null = null
const refresh = createFilter<Video>({
    name: 'VideoFilterSpace',
    selectors,
    rules: { black: [rules.duration, rules.title], white: [rules.titleWhite], forceBlack: [rules.bvid] },
    collect: () => {
        if (!target) return []
        const pathname = getPathname()
        let selector
        // 主页视频
        if (/^\/\d+$/.test(pathname)) {
            selector = `#page-index .small-item, .section-wrap.video-section .items__item, .section-wrap.lists-section .video-list__item`
        }
        // 投稿视频
        if (/^\/\d+\/(?:upload\/)?video$/.test(pathname)) {
            selector = `#submit-video :is(.small-item,.list-item), .video-list .upload-video-card`
        }
        // 旧版空间页 视频合集、视频系列
        if (/^\/\d+\/channel\/(collectiondetail|seriesdetail)/.test(pathname)) {
            selector = `:is(#page-collection-detail,#page-series-detail) li.small-item`
        }
        // 新版空间页 视频合集内视频
        if (/^\/\d+\/lists/.test(pathname)) {
            selector = `.space-lists .video-list .video-list__item, .space-list-details .list-video-item`
        }
        if (!selector) {
            return []
        }
        return Array.from(target.querySelectorAll<HTMLElement>(selector))
    },
})

const panel = createVideoPanel(rules, refresh)
export const videoFilterSpaceGroups = [
    panel.duration(keys.duration),
    panel.title(keys.title),
    panel.bvid(keys.bvid),
    panel.whitelist(keys.titleWhite),
]

export const videoFilterSpaceEntry = async () => {
    panel.init()
    target = await waitForList('#app')
    if (target) observeList(target, refresh, 'full')
}

export const videoFilterSpaceHandler: ContextMenuTargetHandler = (target: HTMLElement): FilterContextMenu[] => {
    if (!isPageSpace()) {
        return []
    }

    const menus: FilterContextMenu[] = []
    // BVID
    if (target.closest('.bili-video-card__title')) {
        const url = (target as HTMLAnchorElement).href
        menus.push(...bvidMenus(rules, keys, refresh, url))
    }
    return menus
}
