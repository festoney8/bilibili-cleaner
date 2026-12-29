import { convertTimeToSec } from '@/utils/tool'
import { createFilter } from '../../core/filter'
import { createDynamicPanel } from '../settings'
import { feedCards, feedSelectors, isRenderedCard } from '../feed'
import { observeList, waitForList } from '../../shared/dom'
import { globalKeys } from '../../shared/gmKeys'
import { createDynamicRules } from '../rules'
import { Dynamic } from '../types'
import { createMenu } from '../contextMenu'

const keys = {
    uploader: { statusKey: 'dyn-uploader-filter-status', valueKey: 'dyn-uploader-filter-value' },
    duration: { statusKey: 'dyn-duration-filter-status', valueKey: globalKeys.duration },
    title: { statusKey: 'dyn-title-keyword-filter-status', valueKey: globalKeys.title },
    content: { statusKey: 'dyn-content-keyword-filter-status', valueKey: globalKeys.content },
    dynVideo: { statusKey: 'dyn-dyn-video-filter-status' },
    playback: { statusKey: 'dyn-playback-filter-status' },
    titleWhite: { statusKey: 'dyn-video-title-white-filter-status', valueKey: globalKeys.titleWhite },
    contentWhite: { statusKey: 'dyn-content-white-filter-status', valueKey: globalKeys.contentWhite },
}

const rules = createDynamicRules()
let target: HTMLElement | null = null
let isAllDyn = true
const refresh = createFilter<Dynamic>({
    name: 'DynamicFilterDynamic',
    selectors: {
        ...feedSelectors,
        uploader: (dyn) => (isAllDyn ? dyn.querySelector('.bili-dyn-title__text')?.textContent?.trim() : undefined),
        duration: (dyn) => {
            const time = dyn
                .querySelector('.bili-dyn-card-video__cover-shadow .duration-time, .bili-dyn-card-video__duration')
                ?.textContent?.trim()
            return time ? convertTimeToSec(time) : undefined
        },
    },
    rules: {
        black: [rules.uploader, rules.duration, rules.title, rules.content, rules.dynVideo, rules.playback],
        white: [rules.titleWhite, rules.contentWhite],
    },
    collect(mode) {
        if (!target) return []
        isAllDyn = !!target.querySelector('.bili-dyn-list-tabs')
        return feedCards(target, mode)
    },
    isReady: isRenderedCard,
})

const panel = createDynamicPanel(rules, refresh)
export const dynamicFilterDynamicGroups = [
    panel.uploader(keys.uploader),
    panel.duration(keys.duration),
    panel.title(keys.title),
    panel.content(keys.content),
    panel.byType(keys.dynVideo, keys.playback),
    panel.whitelist(keys.titleWhite, keys.contentWhite),
]
export const dynamicFilterDynamicHandler = createMenu(rules, keys, refresh)

export const dynamicFilterDynamicEntry = async () => {
    panel.init()
    target = await waitForList('.bili-dyn-home--member')
    if (target) observeList(target, refresh, 'incr')
}
