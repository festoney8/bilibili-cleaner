import { createFilter } from '../../core/filter'
import { createDynamicPanel } from '../settings'
import { feedCards, feedSelectors, isRenderedCard } from '../feed'
import { observeList, waitForList } from '../../shared/dom'
import { globalKeys } from '../../shared/gmKeys'
import { createDynamicRules } from '../rules'
import { Dynamic } from '../types'
import { getPathname } from '@/utils/pageType'

const keys = {
    duration: { statusKey: 'space-dyn-duration-filter-status', valueKey: globalKeys.duration },
    title: { statusKey: 'space-dyn-title-keyword-filter-status', valueKey: globalKeys.title },
    content: { statusKey: 'space-dyn-content-keyword-filter-status', valueKey: globalKeys.content },
    dynVideo: { statusKey: 'space-dyn-video-filter-status' },
    playback: { statusKey: 'space-playback-filter-status' },
    titleWhite: { statusKey: 'space-dyn-video-title-white-filter-status', valueKey: globalKeys.titleWhite },
    contentWhite: { statusKey: 'space-dyn-content-white-filter-status', valueKey: globalKeys.contentWhite },
}

const rules = createDynamicRules()
let target: HTMLElement | null = null
const refresh = createFilter<Dynamic>({
    name: 'DynamicFilterSpace',
    selectors: feedSelectors,
    rules: {
        black: [rules.duration, rules.title, rules.content, rules.dynVideo, rules.playback],
        white: [rules.titleWhite, rules.contentWhite],
    },
    collect(mode) {
        if (!target) return []
        if (!/^\/\d+\/dynamic(?:\/|$)/.test(getPathname())) return []
        return feedCards(target, mode)
    },
    isReady: isRenderedCard,
})

const panel = createDynamicPanel(rules, refresh)
export const dynamicFilterSpaceGroups = [
    panel.duration(keys.duration),
    panel.title(keys.title),
    panel.content(keys.content),
    panel.byType(keys.dynVideo, keys.playback),
    panel.whitelist(keys.titleWhite, keys.contentWhite),
]

export const dynamicFilterSpaceEntry = async () => {
    panel.init()
    target = await waitForList('#app')
    if (target) observeList(target, refresh, 'incr')
}
