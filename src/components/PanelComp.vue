<template>
    <div
        ref="panel"
        :lang="language"
        :style="[panelStyle, style]"
        :class="[
            'no-scrollbar fixed z-10000000 overflow-auto overscroll-none',
            'rounded-xl bg-white shadow-lg will-change-[top,left] select-none',
        ]"
    >
        <div
            ref="bar"
            :class="[
                'sticky top-0 z-10 w-full cursor-move bg-[#00AEEC] py-1.5',
                'text-center',
            ]"
        >
            <div class="text-xl font-black text-white">{{ t(title) }}</div>
            <LanguageSelect />
            <button
                type="button"
                :aria-label="t('关闭')"
                @pointerdown.stop
                :class="[
                    'absolute top-0 right-0 m-1 cursor-pointer text-white',
                    'hover:rounded-full hover:bg-white/40',
                ]"
                @click="emit('close')"
            >
                <span
                    class="block size-8 bg-current"
                    :style="{ mask: closeIconMask }"
                />
            </button>
        </div>
        <div
            :class="[
                'no-scrollbar flex min-h-[calc(100%-2.5rem)] flex-1 flex-col',
                'p-2',
            ]"
        >
            <slot />
        </div>
    </div>
</template>

<script setup lang="ts">
import { language, t } from '@src/i18n'
import {
    Position,
    useDraggable,
    useElementBounding,
    useWindowSize,
} from '@vueuse/core'
import { computed, ref } from 'vue'
import LanguageSelect from './LanguageSelect.vue'
import closeIcon from '@images/panel-close.svg?inline'

const closeIconMask = `url("${closeIcon}") center / contain no-repeat`

const emit = defineEmits(['close'])

const props = defineProps<{
    title: string
    widthPercent: number // 单位vw
    // Viewport width units.
    heightPercent: number // 单位vh
    // Viewport height units.
    minWidth: number // 单位px
    // Pixels.
    minHeight: number // 单位px
    // Pixels.
}>()

const panel = ref<HTMLElement | null>(null)
const bar = ref<HTMLElement | null>(null)

const windowSize = useWindowSize({ includeScrollbar: false })
const { width, height } = useElementBounding(bar, { windowScroll: false }) // bar元素长宽
// Width and height of the drag handle.

const maxPos = computed(() => {
    return {
        x: windowSize.width.value - width.value,
        y: windowSize.height.value - height.value,
    }
})
let rAF = 0
const { style } = useDraggable(panel, {
    // 在bewly首页iframe内位置异常，强制在左上角显示
    // Force the top-left position inside the Bewly home iframe to avoid
    // incorrect positioning.
    initialValue: {
        x: Math.max(
            windowSize.width.value / 2 -
                Math.max(
                    (windowSize.width.value * props.widthPercent) / 100,
                    props.minWidth,
                ) /
                    2,
            0,
        ),
        y: Math.max(
            windowSize.height.value / 2 -
                Math.max(
                    (windowSize.height.value * props.heightPercent) / 100,
                    props.minHeight,
                ) /
                    2,
            0,
        ),
    },
    handle: computed(() => bar.value),
    preventDefault: true,
    capture: false,
    // 限制拖拽范围
    // Constrain dragging to the allowed area.
    onMove: (pos: Position) => {
        cancelAnimationFrame(rAF)
        rAF = requestAnimationFrame(() => {
            if (pos.x < 0) {
                pos.x = 0
            }
            if (pos.y < 0) {
                pos.y = 0
            }
            if (pos.x > maxPos.value.x) {
                pos.x = maxPos.value.x
            }
            if (pos.y > maxPos.value.y) {
                pos.y = maxPos.value.y
            }
        })
    },
})

const panelStyle = computed(() => {
    return {
        width: props.widthPercent + 'vw',
        height: props.heightPercent + 'vh',
        minWidth: props.minWidth + 'px',
        minHeight: props.minHeight + 'px',
    }
})
</script>

<!-- vi: set shiftwidth=4 tabstop=4 expandtab: -->
