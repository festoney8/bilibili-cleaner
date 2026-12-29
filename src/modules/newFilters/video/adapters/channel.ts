import { ContextMenuTargetHandler, FilterContextMenu } from '@/types/filter'
import { createFilter, Selectors } from '../../core/filter'
import { cards, observeList, waitForList } from '../../shared/dom'
import { globalKeys } from '../../shared/gmKeys'
import { bvidMenus, uploaderMenus } from '../contextMenu'
import { createVideoRules } from '../rules'
import { createVideoPanel } from '../settings'
import { Video } from '../types'
import { isPageChannel } from '@/utils/pageType'
import { convertDateToDays, convertTimeToSec, matchBvid } from '@/utils/tool'

const keys = {
    duration: { statusKey: 'channel-duration-filter-status', valueKey: globalKeys.duration },
    uploader: { statusKey: 'channel-uploader-filter-status', valueKey: globalKeys.uploader },
    uploaderKeyword: { statusKey: 'channel-uploader-keyword-filter-status', valueKey: globalKeys.uploaderKeyword },
    bvid: { statusKey: 'channel-bvid-filter-status', valueKey: globalKeys.bvid },
    pubdate: { statusKey: 'channel-pubdate-filter-status', valueKey: globalKeys.pubdate },
    title: { statusKey: 'channel-title-keyword-filter-status', valueKey: globalKeys.title },
    uploaderWhite: { statusKey: 'channel-uploader-whitelist-filter-status', valueKey: globalKeys.uploaderWhite },
    titleWhite: { statusKey: 'channel-title-keyword-whitelist-filter-status', valueKey: globalKeys.titleWhite },
}

const selectors: Selectors<Video> = {
    duration: (video) => {
        const duration = video
            .querySelector('.bili-cover-card__stats .bili-cover-card__stat:last-child span')
            ?.textContent?.trim()
        return duration ? convertTimeToSec(duration) : undefined
    },
    title: (video) => video.querySelector('.bili-video-card__title a')?.textContent?.trim(),
    pubdate: (video) => {
        const text = video
            .querySelector('.bili-video-card__author .bili-video-card__text:nth-child(2)')
            ?.textContent?.trim()
        if (text) {
            const pubdate = text.split(' · ')[1]?.trim()
            if (pubdate) {
                return convertDateToDays(pubdate)
            }
        }
        return undefined
    },
    bvid: (video) => {
        const href =
            video.querySelector('.bili-video-card__title a')?.getAttribute('href') ||
            video.querySelector('.bili-cover-card')?.getAttribute('href')
        return (href && matchBvid(href)) ?? undefined
    },
    uploader: (video) => {
        const text = video
            .querySelector('.bili-video-card__author .bili-video-card__text:nth-child(2)')
            ?.textContent?.trim()
        if (text) {
            return text.split(' · ')[0].trim()
        }
        return undefined
    },
}

const rules = createVideoRules()
let target: HTMLElement | null = null
const refresh = createFilter<Video>({
    name: 'VideoFilterChannel',
    selectors,
    rules: {
        black: [rules.duration, rules.title, rules.pubdate, rules.uploader, rules.uploaderKeyword],
        white: [rules.uploaderWhite, rules.titleWhite],
        forceBlack: [rules.bvid],
    },
    collect: (mode) => (target ? cards(target, `.feed-card`, mode) : []),
})

const panel = createVideoPanel(rules, refresh)
export const videoFilterChannelGroups = [
    panel.duration(keys.duration),
    panel.uploader(keys.uploader, keys.uploaderKeyword),
    panel.title(keys.title),
    panel.bvid(keys.bvid),
    panel.pubdate(keys.pubdate),
    panel.whitelist(keys.titleWhite, keys.uploaderWhite),
]

export const videoFilterChannelEntry = async () => {
    panel.init()
    target = await waitForList('#app')
    if (target) observeList(target, refresh, 'incr')
}

export const videoFilterChannelHandler: ContextMenuTargetHandler = (target: HTMLElement): FilterContextMenu[] => {
    if (!isPageChannel()) {
        return []
    }

    const menus: FilterContextMenu[] = []
    // UP主
    if (target.closest('.bili-video-card__author')) {
        const uploader = target
            .closest('.bili-video-card__author')
            ?.querySelector('.bili-video-card__text:last-child')
            ?.textContent?.split(' · ')[0]
            .trim()
        const url = target.closest<HTMLAnchorElement>('.bili-video-card__author')?.href.trim()

        menus.push(...uploaderMenus(rules, keys, refresh, uploader, url))
    }
    // BVID
    if (target instanceof HTMLAnchorElement && target.closest('.bili-video-card__title')) {
        const url = target.closest('.bili-video-card__title')?.querySelector('a')?.href
        menus.push(...bvidMenus(rules, keys, refresh, url))
    }
    return menus
}
