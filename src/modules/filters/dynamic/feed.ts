import { convertTimeToSec } from '@/utils/tool'
import { Mode, Selectors } from '../core/filter'
import { cards } from '../shared/dom'
import { Dynamic } from './types'

export const feedSelectors: Selectors<Dynamic> = {
    duration: (dyn) => {
        const time = dyn.querySelector('.bili-dyn-card-video__cover-shadow .duration-time')?.textContent?.trim()
        return time ? convertTimeToSec(time) : undefined
    },
    title: (dyn) => dyn.querySelector('.bili-dyn-card-video__title')?.textContent?.trim(),
    content: (dyn) => {
        return Array.from(
            dyn.querySelectorAll(
                `.bili-dyn-content :is(
                    .dyn-card-opus__title,
                    .bili-rich-text__content > span:not(.bili-rich-text-module.at),
                    .dyn-card-opus__summary span
                )`,
            ),
        )
            .map((v) => v?.textContent?.trim())
            .filter((v) => v?.trim())
            .join('\n')
    },
    dynVideo: (dyn) => !!dyn.querySelector('.bili-dyn-time')?.textContent?.includes('动态视频'),
    playback: (dyn) => !!dyn.querySelector('.bili-dyn-time')?.textContent?.includes('直播回放'),
}

export function feedCards(target: HTMLElement, mode: Mode) {
    return cards(target, '.bili-dyn-list__item', mode)
}

// #318 未渲染的占位节点不打访问标记，下次 DOM 更新时重新检查。
export function isRenderedCard(element: HTMLElement) {
    return !!element.querySelector('.bili-dyn-item__body, .bili-dyn-item__header')
}
