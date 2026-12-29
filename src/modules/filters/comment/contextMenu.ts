import { ContextMenuTargetHandler, FilterContextMenu } from '@/types/filter'
import { addItem } from '../shared/contextMenu'
import { ValueKey } from '../shared/settings'
import { CommentRules } from './rules'
import { isCommentPage } from '@/utils/pageType'

export function createMenu(
    rules: CommentRules,
    keys: { username: ValueKey },
    refresh: () => void,
): ContextMenuTargetHandler {
    return (target: HTMLElement): FilterContextMenu[] => {
        if (!isCommentPage()) {
            return []
        }

        const menus: FilterContextMenu[] = []
        if (
            target.parentElement?.id === 'user-name' ||
            target.classList.contains('user-name') ||
            target.classList.contains('sub-user-name')
        ) {
            const username = target.textContent?.trim()
            if (username && rules.username.enabled)
                menus.push(addItem(`屏蔽用户：${username}`, username, keys.username, rules.username.matcher, refresh))
        }
        return menus
    }
}
