import { unsafeWindow } from '$'
import { Item } from '@src/types/item'
import { isEditableEvent, playerGoTo, waitForEle } from '@src/utils/tool'
import { wideScreenManager } from '@src/utils/widePlayer'
import { useEventListener } from '@vueuse/core'

// 禁用滚动调音量
// Disable wheel-based volume control.
let preventVolumeTune = false
// 网页全屏时劫持小窗切换
// Intercept mini player transitions in theater full screen.
const origGetBoundingClientRect = Element.prototype.getBoundingClientRect
let cleanUp = () => {}

// 当前是否是网页全屏模式（包含全屏滚动时的小窗模式）
// Whether theater full screen is active, including its mini player while
// scrolling.
const isWebScreen = (): boolean => {
    if (unsafeWindow.player?.getManifest()?.screenKind === 2) {
        return true
    }
    return document.body?.classList.contains('webscreen-fix')
}

// 当前是否是mini模式
// Whether the player is currently in mini mode.
const isMiniScreen = (): boolean => {
    return unsafeWindow.player?.getManifest()?.screenKind === 3
}

// 网页全屏或全屏时阻止滚动音量调节
// Prevent wheel-based volume control in theater or true full screen.
for (const eventName of ['mousewheel', 'DOMMouseScroll', 'wheel']) {
    useEventListener(
        window,
        eventName,
        (e: WheelEvent) => {
            // 选集区域允许滚动
            // Allow scrolling inside the episode area.
            const target = e.target as HTMLElement
            if (
                target instanceof Element &&
                target.closest('.bpx-player-ctrl-eplist')
            ) {
                return
            }
            if (preventVolumeTune && isWebScreen() && !isMiniScreen()) {
                e.stopImmediatePropagation()
            }
        },
        { capture: true, passive: true },
    )
}

// 全屏可滚动 = 网页全屏功能 + html/body元素申请全屏
// Scrollable full screen combines theater mode with a fullscreen request on
// html or body.
const toggleFullScreen = () => {
    const fullScreenStatus = (): 'ele' | 'f11' | 'not' => {
        if (document.fullscreenElement) {
            return 'ele' // 由元素申请的全屏
            // Full screen requested by an element.
        }
        if (
            window.innerWidth === screen.width &&
            window.innerHeight === screen.height
        ) {
            return 'f11' // 用户F11的全屏
            // Browser full screen entered with F11.
        }
        return 'not' // 非全屏
        // Outside full screen.
    }

    switch (fullScreenStatus()) {
        case 'ele':
            document.exitFullscreen().catch(() => {})
            if (isWebScreen()) {
                playerGoTo('normal')
            }
            break
        case 'f11':
            playerGoTo('normal')
            break
        case 'not':
            document.documentElement.requestFullscreen().catch(() => {})
            if (!isWebScreen()) {
                playerGoTo('web')
            }
            window.scrollTo(0, 0)
            break
    }
}

// 拦截全屏按钮单击
// Intercept clicks on the full-screen button.
const handleFullScreenClick = (e: MouseEvent) => {
    const target = e.target as HTMLElement
    if (
        target.closest('#bilibili-player .bpx-player-ctrl-full') ||
        (target.classList.contains('bpx-player-ctrl-full') &&
            target.classList.contains('#bilibili-player'))
    ) {
        e.stopImmediatePropagation()
        toggleFullScreen()
    }
}

// 拦截双击全屏
// Intercept double-clicks for full screen.
const handleFullScreenDblClick = (e: MouseEvent) => {
    const target = e.target as HTMLElement
    if (
        target.closest('#bilibili-player .bpx-player-video-perch') ||
        (target.classList.contains('bpx-player-video-perch') &&
            target.closest('#bilibili-player'))
    ) {
        e.stopImmediatePropagation()
        document
            .querySelector<HTMLVideoElement>('#bilibili-player video')
            ?.pause()
        toggleFullScreen()
    }
}

// 拦截 F 键全屏
// Intercept F to handle full screen.
const handleKeyFPress = (e: KeyboardEvent) => {
    if (
        e.key.toLocaleLowerCase() !== 'f' ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey
    ) {
        return
    }
    if (isEditableEvent(e)) {
        return
    }
    e.stopImmediatePropagation()
    e.preventDefault()
    toggleFullScreen()
}

export const videoPlayerLayoutItems: Item[] = [
    {
        type: 'switch',
        id: 'default-widescreen',
        name: '自动宽屏播放',
        enableFn: () => {
            unsafeWindow.isWide = true
            wideScreenManager.lock() // 锁定宽屏模式
            // Lock widescreen mode.
            const listener = () => {
                window.scrollTo(0, 64)
                // 监听宽屏按钮出现
                // Wait for the widescreen button to appear.
                waitForEle(
                    document.body,
                    '.bpx-player-ctrl-wide',
                    (node: HTMLElement): boolean => {
                        return node.className.includes('bpx-player-ctrl-wide')
                    },
                ).then((wideBtn) => {
                    if (wideBtn) {
                        wideBtn.click()
                        wideScreenManager.unlock() // 解锁，允许修改宽屏模式
                        // Unlock widescreen mode so it can change.
                    }
                })
            }
            document.readyState !== 'loading'
                ? listener()
                : document.addEventListener('DOMContentLoaded', listener)
        },
    },
    {
        type: 'switch',
        id: 'default-webscreen',
        name: '自动网页全屏播放',
        description: [
            '实验功能，不要与自动宽屏同时启用',
            '偶尔会出现载入时闪屏',
        ],
        enableFn: () => {
            const id = setInterval(() => {
                if (typeof unsafeWindow.player?.requestStatue === 'function') {
                    unsafeWindow.player
                        .requestStatue(2)
                        .then(() => {
                            clearInterval(id)
                            // 播放器占满屏幕时隐藏临时样式
                            // Hide temporary styles once the player fills the
                            // screen.
                            const id2 = setInterval(() => {
                                const container =
                                    document.querySelector<HTMLElement>(
                                        '#bilibili-player ' +
                                            '.bpx-player-container',
                                    )
                                const video =
                                    document.querySelector<HTMLElement>(
                                        '#bilibili-player video',
                                    )
                                if (
                                    container &&
                                    video &&
                                    container.getAttribute('data-screen') ===
                                        'web'
                                ) {
                                    const a =
                                        container.offsetHeight / innerHeight
                                    const b =
                                        container.offsetWidth / innerWidth
                                    const c = video.offsetHeight / innerHeight
                                    if (
                                        a > 0.9 &&
                                        a < 1.1 &&
                                        b > 0.9 &&
                                        b < 1.1 &&
                                        c > 0.9 &&
                                        c < 1.1
                                    ) {
                                        clearInterval(id2)
                                        setTimeout(() => {
                                            document.documentElement.classList.add(
                                                'webscreen-loaded',
                                            )
                                        }, 1000)
                                    }
                                }
                            }, 200)
                        })
                        .catch(() => {})
                }
            }, 100)
            // 修复方向键默认不调音量问题，在用户按上下方向键时聚焦一下player，对自动连播生效
            // Focus the player on Up/Down so volume control still works after
            // autoplay advances.
            document.addEventListener(
                'keydown',
                (e) => {
                    if (
                        isWebScreen() &&
                        (e.key === 'ArrowUp' || e.key === 'ArrowDown')
                    ) {
                        const target = e.target as HTMLElement
                        if (
                            target &&
                            (target.tagName === 'INPUT' ||
                                target.tagName === 'TEXTAREA' ||
                                target.isContentEditable)
                        ) {
                            return
                        }
                        document
                            .querySelector<HTMLElement>(
                                '#bilibili-player .bpx-player-dm-root',
                            )
                            ?.click()
                    }
                },
                true,
            )
        },
    },
    {
        type: 'switch',
        id: 'webscreen-scrollable',
        name: '网页全屏时 页面可滚动',
        description: ['启用后滚轮无法调节音量，刷新生效'],
        enableFn: () => {
            preventVolumeTune = true
        },
        disableFn: () => {
            preventVolumeTune = false
        },
        enableFnRunAt: 'document-end',
    },
    {
        type: 'switch',
        id: 'fullscreen-scrollable',
        name: '网页全屏/真全屏时 页面可滚动',
        description: ['启用后滚轮无法调节音量，刷新生效'],
        enableFn: () => {
            preventVolumeTune = true
            document.addEventListener('click', handleFullScreenClick, true)
            document.addEventListener(
                'dblclick',
                handleFullScreenDblClick,
                true,
            )
        },
        disableFn: () => {
            preventVolumeTune = false
            document.removeEventListener('click', handleFullScreenClick, true)
            document.removeEventListener(
                'dblclick',
                handleFullScreenDblClick,
                true,
            )
        },
    },
    {
        type: 'switch',
        id: 'fullscreen-key-f-scrollable',
        name: '按 F 键全屏可滚动',
        description: ['需同时启用真全屏页面滚动'],
        enableFn: () => {
            window.addEventListener('keydown', handleKeyFPress, true)
        },
        disableFn: () => {
            window.removeEventListener('keydown', handleKeyFPress, true)
        },
    },
    {
        type: 'switch',
        id: 'screen-scrollable-enable-mini-player',
        name: '网页全屏滚动时 启用小窗播放器',
        description: [
            '会导致播放器内选集列表滚动失效',
            '实验功能，不支持真全屏',
        ],
        enableFn: () => {
            // 劫持 getBoundingClientRect
            // Override getBoundingClientRect.
            // 网页全屏滚动时，对小窗触发元素强行返回 top=999999
            // While scrolling in theater full screen, report top=999999 for
            // the element that triggers the mini player.
            Element.prototype.getBoundingClientRect = function () {
                if (
                    !document.fullscreenElement &&
                    isWebScreen() &&
                    (this.id === 'arc_toolbar_report' ||
                        this.id === 'playlistToolbar')
                ) {
                    const rect = origGetBoundingClientRect.call(this)
                    return new Proxy(rect, {
                        get(target, prop) {
                            return prop === 'top'
                                ? 999999
                                : target[prop as keyof DOMRect]
                        },
                    })
                }
                return origGetBoundingClientRect.call(this)
            }

            // 网页全屏时接管小窗切换
            // Take over mini player switching in theater full screen.
            cleanUp = useEventListener(window, 'scroll', () => {
                if (!document.fullscreenElement && isWebScreen()) {
                    const currIsMiniScreen = isMiniScreen()
                    // 向下滚动离开第一屏，mini模式
                    // Switch to the mini player when scrolling below the first
                    // viewport.
                    if (!currIsMiniScreen && scrollY >= innerHeight * 1.05) {
                        playerGoTo('mini')
                    }
                    // 向上滚动进入第一屏，恢复网页全屏
                    // Restore theater full screen when scrolling back into the
                    // first viewport.
                    else if (
                        currIsMiniScreen &&
                        scrollY < innerHeight * 1.05
                    ) {
                        playerGoTo('web')
                    }
                }
            })
        },
        disableFn: () => {
            Element.prototype.getBoundingClientRect = origGetBoundingClientRect
            cleanUp()
        },
    },
    {
        type: 'switch',
        id: 'screen-scrollable-move-header-bottom',
        name: '全屏滚动时 在视频底部显示顶栏',
        description: ['网页全屏/真全屏滚动时生效'],
    },
    {
        type: 'switch',
        id: 'video-page-exchange-player-position',
        name: '播放器和视频信息 交换位置',
    },
    {
        type: 'number',
        id: 'normalscreen-width',
        name: '普通播放宽度调节（-1禁用）',
        minValue: -1,
        maxValue: 100,
        step: 0.1,
        defaultValue: -1,
        disableValue: -1,
        addonText: 'vw',
        fn: (value: number) => {
            document.documentElement.style.setProperty(
                '--normalscreen-width',
                `${value}vw`,
            )
        },
    },
]

// vi: set shiftwidth=4 tabstop=4 expandtab:
