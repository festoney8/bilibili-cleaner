import {
    isPageBangumi,
    isPageChannel,
    isPageDynamic,
    isPageFestival,
    isPageHomepage,
    isPagePlaylist,
    isPagePopular,
    isPageSearch,
    isPageSpace,
    isPageVideo,
} from '@src/utils/pageType'
import { useStorage } from '@vueuse/core'
import { defineStore } from 'pinia'
import { ref } from 'vue'

/**
 * 控制几种view的显示/隐藏状态
 * Control which views are visible.
 */

export const useRulePanelStore = defineStore('RulePanel', () => {
    const isShow = ref(false)
    const show = () => {
        isShow.value = true
    }
    const hide = () => {
        isShow.value = false
    }
    const toggle = () => {
        isShow.value = !isShow.value
    }
    const isPageValid = () => true
    return { isShow, show, hide, toggle, isPageValid }
})

export const useVideoFilterPanelStore = defineStore('VideoFilterPanel', () => {
    const isShow = ref(false)
    const show = () => {
        isShow.value = true
    }
    const hide = () => {
        isShow.value = false
    }
    const toggle = () => {
        isShow.value = !isShow.value
    }
    const isPageValid = () => {
        return (
            isPageHomepage() ||
            isPageVideo() ||
            isPagePlaylist() ||
            isPagePopular() ||
            isPageChannel() ||
            isPageSearch() ||
            isPageSpace()
        )
    }
    return { isShow, show, hide, toggle, isPageValid }
})

export const useCommentFilterPanelStore = defineStore(
    'CommentFilterPanel',
    () => {
        const isShow = ref(false)
        const show = () => {
            isShow.value = true
        }
        const hide = () => {
            isShow.value = false
        }
        const toggle = () => {
            isShow.value = !isShow.value
        }
        const isPageValid = () => {
            return (
                isPageVideo() ||
                isPageBangumi() ||
                isPageDynamic() ||
                isPageSpace() ||
                isPagePlaylist() ||
                isPageFestival()
            )
        }
        return { isShow, show, hide, toggle, isPageValid }
    },
)

export const useDynamicFilterPanelStore = defineStore(
    'DynamicFilterPanel',
    () => {
        const isShow = ref(false)
        const show = () => {
            isShow.value = true
        }
        const hide = () => {
            isShow.value = false
        }
        const toggle = () => {
            isShow.value = !isShow.value
        }
        const isPageValid = () => {
            return isPageDynamic() || isPageSpace()
        }
        return { isShow, show, hide, toggle, isPageValid }
    },
)

// 快捷按钮
// Shortcut buttons.
export const useSideBtnStore = defineStore('SideBtn', () => {
    const isShow = useStorage(
        'bili-cleaner-side-btn-show',
        false,
        localStorage,
    )
    const show = () => {
        isShow.value = true
    }
    const hide = () => {
        isShow.value = false
    }
    const toggle = () => {
        isShow.value = !isShow.value
    }
    return { isShow, show, hide, toggle }
})

export const useArticleFilterPanelStore = defineStore(
    'ArticleFilterPanel',
    () => {
        const isShow = ref(false)
        const show = () => {
            isShow.value = true
        }
        const hide = () => {
            isShow.value = false
        }
        const toggle = () => {
            isShow.value = !isShow.value
        }
        const isPageValid = () => isPageSearch()
        return { isShow, show, hide, toggle, isPageValid }
    },
)

// vi: set shiftwidth=4 tabstop=4 expandtab:
