import { createFilter } from '../../core/filter'
import { observeList } from '../../shared/dom'
import { globalKeys } from '../../shared/gmKeys'
import { createDynamicRules } from '../rules'
import { Dynamic } from '../types'
import { GM_getValue } from '$'

const keys = {
    uploader: { statusKey: 'dyn-uploader-filter-status', valueKey: 'dyn-uploader-filter-value' },
    title: { statusKey: 'dyn-title-keyword-filter-status', valueKey: globalKeys.title },
    content: { statusKey: 'dyn-content-keyword-filter-status', valueKey: globalKeys.content },
    titleWhite: { statusKey: 'dyn-video-title-white-filter-status', valueKey: globalKeys.titleWhite },
    contentWhite: { statusKey: 'dyn-content-white-filter-status', valueKey: globalKeys.contentWhite },
}

const rules = createDynamicRules()
let target: HTMLElement | null = null
const refresh = createFilter<Dynamic>({
    name: 'DynamicFilterHeader',
    selectors: {
        uploader: (dyn) => {
            return dyn.querySelector('.user-name')?.textContent?.trim()
        },
        title: (dyn) => {
            return dyn.querySelector('.all-in-one-article-title:not(:has(.article-tag))')?.textContent?.trim()
        },
        content: (dyn) => {
            return dyn
                .querySelector('.all-in-one-article-title:has(.article-tag)')
                ?.textContent?.replace('专栏', '')
                .trim()
        },
    },
    rules: { black: [rules.uploader, rules.title, rules.content], white: [rules.titleWhite, rules.contentWhite] },
    hideMode: 'style',
    runWithoutBlack: () => true,
    collect: () => Array.from(target?.querySelectorAll<HTMLElement>('#biliHeaderDynScrollCon .dynamic-all > a') ?? []),
})

// 顶栏无独立面板，只在初始化时读取动态页的开关与名单。
export function dynamicFilterHeaderEntry() {
    for (const name of Object.keys(keys) as (keyof typeof keys)[]) {
        rules[name].enabled = !!GM_getValue(keys[name].statusKey)
        rules[name].matcher.setParam(GM_getValue<string[]>(keys[name].valueKey, []))
    }
    let count = 0
    const id = setInterval(() => {
        target = document.querySelector('.right-entry')
        if (target) {
            clearInterval(id)
            observeList(target, refresh, 'full')
        }
        if (++count > 10) clearInterval(id)
    }, 1000)
}
