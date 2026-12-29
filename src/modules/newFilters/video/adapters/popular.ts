import { ContextMenuTargetHandler, FilterContextMenu } from '@/types/filter'
import { createFilter, Selectors } from '../../core/filter'
import { observeList, waitForList } from '../../shared/dom'
import { globalKeys } from '../../shared/gmKeys'
import { bvidMenus, uploaderMenus } from '../contextMenu'
import { createVideoRules } from '../rules'
import { createVideoPanel } from '../settings'
import { Video } from '../types'
import { isPagePopular } from '@/utils/pageType'
import { calcQuality } from '@/utils/tool'

const keys = {
    duration: { statusKey: 'popular-duration-filter-status', valueKey: globalKeys.duration },
    uploader: { statusKey: 'popular-uploader-filter-status', valueKey: globalKeys.uploader },
    uploaderKeyword: { statusKey: 'popular-uploader-keyword-filter-status', valueKey: globalKeys.uploaderKeyword },
    bvid: { statusKey: 'popular-bvid-filter-status', valueKey: globalKeys.bvid },
    title: { statusKey: 'popular-title-keyword-filter-status', valueKey: globalKeys.title },
    quality: { statusKey: 'popular-quality-filter-status', valueKey: globalKeys.quality },
    dimension: { statusKey: 'popular-dimension-filter-status' },
    uploaderWhite: { statusKey: 'popular-uploader-whitelist-filter-status', valueKey: globalKeys.uploaderWhite },
    titleWhite: { statusKey: 'popular-title-keyword-whitelist-filter-status', valueKey: globalKeys.titleWhite },
}

interface PopularItem {
    title?: string
    bvid?: string
    owner?: { name?: string }
    duration?: number
    stat?: { coin?: number; like?: number }
    dimension?: { height?: number; width?: number }
}

interface PopularCard extends HTMLElement {
    __vue__?: { videoData?: PopularItem; list?: PopularItem[] }
}

function getVideoData(video: PopularCard) {
    if (!video.classList.contains('rank-item')) return video.__vue__?.videoData
    // 排行榜的 Vue 数据挂在整张榜单上。
    const rank = parseInt(video.dataset.rank ?? '')
    if (rank > 0) return video.closest<PopularCard>('.rank-list-wrap')?.__vue__?.list?.[rank - 1]
}

const selectors: Selectors<Video> = {
    title: (video) => getVideoData(video)?.title,
    bvid: (video) => getVideoData(video)?.bvid,
    uploader: (video) => getVideoData(video)?.owner?.name,
    duration: (video) => getVideoData(video)?.duration,
    quality: (video) => {
        const stat = getVideoData(video)?.stat
        if (stat && typeof stat.coin === 'number' && typeof stat.like === 'number') {
            return calcQuality(stat.coin / stat.like)
        }
        return undefined
    },
    // true竖屏, false横屏
    dimension: (video) => {
        const dimension = getVideoData(video)?.dimension
        if (dimension && typeof dimension.height === 'number' && typeof dimension.width === 'number') {
            return dimension?.height > dimension?.width
        }
        return undefined
    },
}

const rules = createVideoRules()
let target: HTMLElement | null = null
const refresh = createFilter<Video>({
    name: 'VideoFilterPopular',
    selectors,
    rules: {
        black: [rules.duration, rules.title, rules.uploader, rules.uploaderKeyword, rules.dimension, rules.quality],
        white: [rules.uploaderWhite, rules.titleWhite],
        forceBlack: [rules.bvid],
    },
    collect: () =>
        Array.from(
            target?.querySelectorAll<HTMLElement>(
                `.card-list .video-card, .video-list .video-card, .rank-list:not(.pgc-list) .rank-item`,
            ) ?? [],
        ),
})

const panel = createVideoPanel(rules, refresh)
export const videoFilterPopularGroups = [
    panel.duration(keys.duration),
    panel.uploader(keys.uploader, keys.uploaderKeyword),
    panel.quality(keys.dimension, keys.quality),
    panel.title(keys.title),
    panel.bvid(keys.bvid),
    panel.whitelist(keys.titleWhite, keys.uploaderWhite),
]

export const videoFilterPopularEntry = async () => {
    panel.init()
    target = await waitForList('#app')
    if (target) observeList(target, refresh, 'full')
}

export const videoFilterPopularHandler: ContextMenuTargetHandler = (target: HTMLElement): FilterContextMenu[] => {
    if (!isPagePopular()) {
        return []
    }

    const menus: FilterContextMenu[] = []
    // UP主
    if (target.closest('.up-name')) {
        const uploader = target.textContent?.trim()
        menus.push(...uploaderMenus(rules, keys, refresh, uploader))
    }
    // BVID
    if (
        (target.classList.contains('title') && target.closest('.info a')) ||
        target.classList.contains('video-name') ||
        target.classList.contains('lazy-image')
    ) {
        let url = target.getAttribute('href') || target.parentElement?.getAttribute('href')
        if (!url) {
            url = target.closest('.video-card')?.querySelector('.video-card__content > a')?.getAttribute('href')
        }
        menus.push(...bvidMenus(rules, keys, refresh, url))
    }
    return menus
}
