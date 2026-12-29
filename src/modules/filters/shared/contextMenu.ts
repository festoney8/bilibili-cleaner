import { FilterContextMenu } from '@/types/filter'
import { logger } from '@/utils/logger'
import { GM_getValue, GM_setValue } from '$'
import { uniq } from 'es-toolkit/array'
import { StringMatcher } from '../core/matchers/string'
import { ValueKey } from './settings'

export function addItem(
    name: string,
    value: string,
    { valueKey }: ValueKey,
    matcher: StringMatcher,
    refresh: () => void,
): FilterContextMenu {
    return {
        name,
        fn: () => {
            try {
                matcher.addParam(value)
                refresh()
                const values = GM_getValue<string[]>(valueKey, [])
                GM_setValue(valueKey, uniq([value, ...values]))
            } catch (error) {
                logger.error(`${name} failed`, error)
            }
        },
    }
}

export function copyLink(name: string, url: string): FilterContextMenu {
    return { name, fn: () => navigator.clipboard.writeText(url).catch(() => {}) }
}
