import { ContextMenuTargetHandler, FilterContextMenu } from '@/types/filter'
import { addItem, copyLink } from '../shared/contextMenu'
import { ValueKey } from '../shared/settings'
import { ArticleRules } from './rules'
import { matchSpaceUrl } from '@/utils/tool'

export function createMenu(
    rules: ArticleRules,
    keys: { author: ValueKey; authorWhite: ValueKey },
    refresh: () => void,
): ContextMenuTargetHandler {
    return (target: HTMLElement): FilterContextMenu[] => {
        if (location.host !== 'search.bilibili.com') {
            return []
        }

        const menus: FilterContextMenu[] = []
        const authorEl = target.closest('.atc-author')
        if (authorEl) {
            const author = authorEl.querySelector('.lh_xs')?.textContent?.trim()
            const url = authorEl.querySelector<HTMLAnchorElement>('a')?.href?.trim()
            const spaceUrl = matchSpaceUrl(url)

            if (author && rules.author.enabled)
                menus.push(addItem(`屏蔽专栏作者：${author}`, author, keys.author, rules.author.matcher, refresh))
            if (author && rules.authorWhite.enabled)
                menus.push(
                    addItem('将专栏作者加入白名单', author, keys.authorWhite, rules.authorWhite.matcher, refresh),
                )
            if (spaceUrl && (rules.author.enabled || rules.authorWhite.enabled))
                menus.push(copyLink('复制主页链接', 'https://' + spaceUrl))
        }
        return menus
    }
}
