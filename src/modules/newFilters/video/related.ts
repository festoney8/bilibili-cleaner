import { unsafeWindow } from '$'
import { logger } from '@/utils/logger'

interface VueApp extends HTMLElement {
    __vue__?: { $store?: { state?: { related?: { bvid?: string }[] } } }
}

// 同步过滤右侧推荐列表、视频结束时的接下来播放。
export function filterRelated(blackBvids: Set<string>) {
    try {
        for (const doc of [unsafeWindow.document, document]) {
            const app = doc.querySelector<VueApp>('#app')
            const related = app?.__vue__?.$store?.state?.related
            if (!Array.isArray(related)) continue
            for (let i = related.length - 1; i >= 0; i--) {
                const id = related[i]?.bvid
                if (id && blackBvids.has(id)) related.splice(i, 1)
            }
            break
        }
    } catch (error) {
        logger.error('VideoFilterVideo filter vue state related error', error)
    }
}
