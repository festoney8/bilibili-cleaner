import { ContextMenuTargetHandler, FilterContextMenu } from '@/types/filter'
import { createFilter, Selectors } from '../../core/filter'
import { observeList, waitForList } from '../../shared/dom'
import { globalKeys } from '../../shared/gmKeys'
import { bvidMenus, uploaderMenus } from '../contextMenu'
import { createVideoRules } from '../rules'
import { createVideoPanel } from '../settings'
import { Video } from '../types'
import { isPageSearch } from '@/utils/pageType'
import { convertTimeToSec, matchBvid } from '@/utils/tool'
import { setRelativity, getRelativity } from '../relativity'

const keys = {
    duration: { statusKey: 'search-duration-filter-status', valueKey: globalKeys.duration },
    uploader: { statusKey: 'search-uploader-filter-status', valueKey: globalKeys.uploader },
    uploaderKeyword: { statusKey: 'search-uploader-keyword-filter-status', valueKey: globalKeys.uploaderKeyword },
    bvid: { statusKey: 'search-bvid-filter-status', valueKey: globalKeys.bvid },
    title: { statusKey: 'search-title-keyword-filter-status', valueKey: globalKeys.title },
    relativity: { statusKey: 'search-relativity-filter-status', valueKey: 'search-relativity-threshold-value' },
    uploaderWhite: { statusKey: 'search-uploader-whitelist-filter-status', valueKey: globalKeys.uploaderWhite },
    titleWhite: { statusKey: 'search-title-keyword-whitelist-filter-status', valueKey: globalKeys.titleWhite },
}

const selectors: Selectors<Video> = {
    duration: (video) => {
        const duration = video.querySelector('.bili-video-card__stats__duration')?.textContent?.trim()
        return duration ? convertTimeToSec(duration) : undefined
    },
    title: (video) => video.querySelector('.bili-video-card__info--tit')?.textContent?.trim(),
    bvid: (video) => {
        const href =
            video.querySelector('.bili-video-card__wrap > a')?.getAttribute('href') ||
            video.querySelector('.bili-video-card__info--right > a')?.getAttribute('href')
        return (href && matchBvid(href)) ?? undefined
    },
    // 相关度百分数
    // hit_columns 非空为100(搜索命中)
    // hit_columns 为空按 bigram 覆盖率二次筛查(0~100)
    relativity: (video, read) => getRelativity(video, read('bvid')),
    uploader: (video) => {
        return (
            video.querySelector('.bili-video-card__info--author')?.textContent?.trim() ||
            video.closest('.user-list')?.querySelector('.user-name')?.textContent?.trim()
        )
    },
}

const rules = createVideoRules()
let target: HTMLElement | null = null
const checkVideos = createFilter<Video>({
    name: 'VideoFilterSearch',
    selectors,
    rules: {
        black: [rules.duration, rules.title, rules.uploader, rules.uploaderKeyword, rules.relativity],
        white: [rules.uploaderWhite, rules.titleWhite],
        forceBlack: [rules.bvid],
    },
    collect: () =>
        target
            ? [
                  ...target.querySelectorAll<HTMLElement>(
                      ':where(.video.search-all-list, .search-page-video) .video-list > div',
                  ),
                  ...document.querySelectorAll<HTMLElement>('.user-list .video-list-item'),
              ]
            : [],
})

// 用户卡片只使用 UP 主规则，与卡片内的视频分别收集、分别统计。
const checkUploader = createFilter<Video>({
    name: 'VideoFilterSearchUserCard',
    selectors: { uploader: (card) => card.querySelector('.user-name')?.textContent?.trim() },
    rules: { black: [rules.uploader, rules.uploaderKeyword], white: [rules.uploaderWhite] },
    collect() {
        const card = target?.querySelector<HTMLElement>('.user-list')
        return card?.querySelector('a.user-name')?.textContent?.trim() ? [card] : []
    },
    runWithoutBlack: (hasWhite) => hasWhite,
})

function refresh() {
    checkUploader()
    checkVideos()
}

const panel = createVideoPanel(rules, refresh)
export const videoFilterSearchGroups = [
    panel.relativity(keys.relativity, setRelativity),
    panel.duration(keys.duration),
    panel.uploader(keys.uploader, keys.uploaderKeyword),
    panel.title(keys.title),
    panel.bvid(keys.bvid),
    panel.whitelist(keys.titleWhite, keys.uploaderWhite),
]

export const videoFilterSearchEntry = async () => {
    panel.init()
    target = await waitForList('.search-layout')
    if (target) observeList(target, refresh, 'full')
}

export const videoFilterSearchHandler: ContextMenuTargetHandler = (target: HTMLElement): FilterContextMenu[] => {
    if (!isPageSearch()) {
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

    // 搜索页同名用户卡片
    if (target.closest('div.user-list .info-card')) {
        const userList = target.closest('div.user-list')
        const userAnchor = userList?.querySelector<HTMLAnchorElement>('a.user-name')
        const uploader = userAnchor?.textContent?.trim()
        const url = userAnchor?.href.trim()

        menus.push(...uploaderMenus(rules, keys, refresh, uploader, url))
    }

    // BVID
    if (target.classList.contains('bili-video-card__info--tit') || target.closest('.bili-video-card__info--tit')) {
        const url = (target.closest('a') as HTMLAnchorElement)?.href
        menus.push(...bvidMenus(rules, keys, refresh, url))
    }
    return menus
}
