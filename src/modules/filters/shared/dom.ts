import config from '@/config'
import { waitForEle } from '@/utils/tool'
import { Mode } from '../core/filter'

export function cards(target: HTMLElement, selector: string, mode: Mode) {
    const suffix = mode === 'incr' ? `:not([${config.filterVisitSign}])` : ''
    return Array.from(target.querySelectorAll<HTMLElement>(selector + suffix))
}

export function observeList(target: HTMLElement, check: (mode: Mode) => void, mode: Mode, subtree = true) {
    check('full')
    new MutationObserver(() => check(mode)).observe(target, { childList: true, subtree })
}

export function waitForList(selector: string) {
    return waitForEle(document, selector, (node) => node.matches(selector))
}
