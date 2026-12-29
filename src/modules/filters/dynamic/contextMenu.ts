import { ContextMenuTargetHandler, FilterContextMenu } from '@/types/filter'
import { addItem } from '../shared/contextMenu'
import { ValueKey } from '../shared/settings'
import { DynamicRules } from './rules'
import { isPageDynamic } from '@/utils/pageType'

export function createMenu(
    rules: DynamicRules,
    keys: { uploader: ValueKey },
    refresh: () => void,
): ContextMenuTargetHandler {
    return (target: HTMLElement): FilterContextMenu[] => {
        if (!isPageDynamic()) {
            return []
        }
        const menus: FilterContextMenu[] = []
        if (target.classList.contains('bili-dyn-title__text')) {
            const uploader = target.textContent?.trim()
            if (uploader && rules.uploader.enabled)
                menus.push(
                    addItem(`隐藏用户动态：${uploader}`, uploader, keys.uploader, rules.uploader.matcher, refresh),
                )
        }
        return menus
    }
}
