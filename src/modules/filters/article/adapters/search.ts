import { createFilter } from '../../core/filter'
import { observeList, waitForList } from '../../shared/dom'
import { createMenu } from '../contextMenu'
import { createArticlePanel } from '../settings'
import { createArticleRules } from '../rules'
import { Article } from '../types'

const keys = {
    author: { statusKey: 'search-article-author-filter-status', valueKey: 'global-article-author-filter-value' },
    authorKeyword: {
        statusKey: 'search-article-author-keyword-filter-status',
        valueKey: 'global-article-author-keyword-filter-value',
    },
    title: {
        statusKey: 'search-article-title-keyword-filter-status',
        valueKey: 'global-article-title-keyword-filter-value',
    },
    authorWhite: {
        statusKey: 'search-article-author-whitelist-filter-status',
        valueKey: 'global-article-author-whitelist-filter-value',
    },
    titleWhite: {
        statusKey: 'search-article-title-keyword-whitelist-filter-status',
        valueKey: 'global-article-title-keyword-whitelist-filter-value',
    },
}

const rules = createArticleRules()
let target: HTMLElement | null = null
const refresh = createFilter<Article>({
    name: 'ArticleFilterSearch',
    selectors: {
        author: (card) => {
            return card.querySelector('.atc-author .lh_xs')?.textContent?.trim()
        },
        title: (card) => {
            return card.querySelector('.i_card_title a')?.getAttribute('title')?.trim()
        },
    },
    rules: { black: [rules.author, rules.authorKeyword, rules.title], white: [rules.authorWhite, rules.titleWhite] },
    runWithoutBlack: (hasWhite) => hasWhite,
    collect: () => Array.from(target?.querySelector('div.media-list')?.children ?? []) as HTMLElement[],
})

const panel = createArticlePanel(rules, refresh)
export const articleFilterGroups = [
    panel.author(keys.author, keys.authorKeyword),
    panel.title(keys.title),
    panel.whitelist(keys.authorWhite, keys.titleWhite),
]
export const articleFilterHandler = createMenu(rules, keys, refresh)
export const articleFilterEntry = async () => {
    panel.init()
    target = await waitForList('div.search-content')
    if (target) observeList(target, refresh, 'full')
}
