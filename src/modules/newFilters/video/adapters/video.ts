import { ContextMenuTargetHandler, FilterContextMenu } from '@/types/filter'
import { createFilter, Selectors } from '../../core/filter'
import { observeList, waitForList } from '../../shared/dom'
import { globalKeys } from '../../shared/gmKeys'
import { bvidMenus, uploaderMenus } from '../contextMenu'
import { createVideoRules } from '../rules'
import { createVideoPanel } from '../settings'
import { Video } from '../types'
import { isPageBangumi, isPagePlaylist, isPageVideo } from '@/utils/pageType'
import { convertTimeToSec, matchBvid } from '@/utils/tool'
import { filterRelated } from '../related'

const keys = {
    duration: { statusKey: 'video-duration-filter-status', valueKey: globalKeys.duration },
    uploader: { statusKey: 'video-uploader-filter-status', valueKey: globalKeys.uploader },
    uploaderKeyword: { statusKey: 'video-uploader-keyword-filter-status', valueKey: globalKeys.uploaderKeyword },
    bvid: { statusKey: 'video-bvid-filter-status', valueKey: globalKeys.bvid },
    title: { statusKey: 'video-title-keyword-filter-status', valueKey: globalKeys.title },
    related: { statusKey: 'video-related-filter-status' },
    uploaderWhite: { statusKey: 'video-uploader-whitelist-filter-status', valueKey: globalKeys.uploaderWhite },
    titleWhite: { statusKey: 'video-title-keyword-whitelist-filter-status', valueKey: globalKeys.titleWhite },
}

const selectors: Selectors<Video> = {
    duration: (video) => {
        const duration = video.querySelector('.pic-box span.duration')?.textContent
        return duration ? convertTimeToSec(duration) : undefined
    },
    title: (video) => video.querySelector('.info > a p')?.textContent?.trim(),
    bvid: (video) => {
        const href =
            video.querySelector('.info > a')?.getAttribute('href') ||
            video.querySelector('.pic-box .framepreview-box > a')?.getAttribute('href')
        return (href && matchBvid(href)) ?? undefined
    },
    uploader: (video) => video.querySelector('.info > .upname .name')?.textContent?.trim(),
}

const rules = createVideoRules()
let target: HTMLElement | null = null
const refresh = createFilter<Video>({
    name: 'VideoFilterVideo',
    selectors,
    rules: {
        black: [rules.duration, rules.title, rules.uploader, rules.uploaderKeyword],
        white: [rules.uploaderWhite, rules.titleWhite],
        forceBlack: [rules.bvid],
    },
    collect: () =>
        Array.from(
            target?.querySelectorAll<HTMLElement>(`.next-play :is(.video-page-card-small, .video-page-operator-card-small),
            .rec-list :is(.video-page-card-small, .video-page-operator-card-small), .recommend-video-card`) ?? [],
        ),
    afterMatch(rows) {
        if (!rules.related.enabled) return
        const blocked = new Set<string>()
        for (const row of rows) {
            if (!row.hidden) continue
            const id = row.read('bvid')
            if (id) blocked.add(id)
        }
        if (blocked.size) filterRelated(blocked)
    },
})

const panel = createVideoPanel(rules, refresh)
export const videoFilterVideoGroups = [
    panel.duration(keys.duration),
    panel.uploader(keys.uploader, keys.uploaderKeyword),
    panel.title(keys.title),
    panel.bvid(keys.bvid),
    panel.related(keys.related),
    panel.whitelist(keys.titleWhite, keys.uploaderWhite),
]

export const videoFilterVideoEntry = async () => {
    panel.init()
    target = await waitForList('#reco_list, .recommend-list-v1, .recommend-list-container')
    if (target) observeList(target, refresh, 'full')
}

export const videoFilterVideoHandler: ContextMenuTargetHandler = (target: HTMLElement): FilterContextMenu[] => {
    if (!(isPageVideo() || isPagePlaylist() || isPageBangumi())) {
        return []
    }

    const menus: FilterContextMenu[] = []
    // UP主
    if (
        target.closest('.right-container, .recommend-list-container, .up-panel-container') &&
        (target.classList.contains('name') ||
            target.classList.contains('up-name') ||
            target.parentElement?.classList.contains('up-name') ||
            target.closest('.staff-info'))
    ) {
        const uploader =
            target.closest('.staff-info')?.querySelector('.staff-name')?.textContent?.trim() ||
            target.textContent?.trim() ||
            target.parentElement?.textContent?.trim()
        const url = target.closest('.upname')?.querySelector(':scope a')?.getAttribute('href')

        menus.push(...uploaderMenus(rules, keys, refresh, uploader, url))
    }
    // BVID
    if (target.closest('.right-container, .recommend-list-container') && target.classList.contains('title')) {
        const url = target.parentElement?.getAttribute('href')
        menus.push(...bvidMenus(rules, keys, refresh, url))
    }
    return menus
}
