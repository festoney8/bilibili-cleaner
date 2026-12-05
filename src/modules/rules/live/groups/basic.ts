import { unsafeWindow } from '$'
import { Item } from '@src/types/item'
import { waitForHead } from '@src/utils/init'
import { logger } from '@src/utils/logger'
import { isPageLive } from '@src/utils/pageType'
import { once } from 'es-toolkit/function'

let observer: MutationObserver | undefined

export const liveBasicItems: Item[] = [
    {
        type: 'switch',
        id: 'live-page-sidebar-vm',
        name: '隐藏 页面右侧按钮 实验室/关注',
        defaultEnable: true,
    },
    {
        type: 'switch',
        id: 'live-page-hide-swiper',
        name: '隐藏 直播首页横幅',
        defaultEnable: true,
    },
    {
        type: 'switch',
        id: 'live-page-default-skin',
        name: '禁用 播放器皮肤',
        enableFn: () => {
            const style =
                document.querySelector<HTMLStyleElement>('head #skin-css')
            if (style) {
                style.disabled = true
            }
            observer = new MutationObserver((mutations) => {
                for (const mutation of mutations) {
                    for (const node of mutation.addedNodes) {
                        if (
                            node instanceof HTMLStyleElement &&
                            node.id === 'skin-css'
                        ) {
                            node.disabled = true
                        }
                    }
                }
            })
            waitForHead().then(() => {
                observer?.observe(document.head, { childList: true })
            })
        },
        disableFn: () => {
            observer?.disconnect()
            const style =
                document.querySelector<HTMLStyleElement>('head #skin-css')
            if (style) {
                style.disabled = false
            }
        },
    },
    {
        type: 'switch',
        id: 'live-page-remove-wallpaper',
        name: '禁用 直播背景',
    },

    {
        type: 'switch',
        id: 'activity-live-auto-jump',
        name: '活动直播自动跳转普通直播',
        noStyle: true,
        enableFn: async () => {
            if (!/\/\d+/.test(location.pathname)) {
                return
            }
            if (self !== top) {
                return
            }
            let cnt = 0
            const id = setInterval(() => {
                if (
                    document.querySelector(
                        '.rendererRoot, #main.live-activity-full-main, ' +
                            '#internationalHeader, ' +
                            'iframe[src*="live.bilibili.com/blanc/"]',
                    )
                ) {
                    location.href = location.href.replace(
                        'live.bilibili.com/',
                        'live.bilibili.com/blanc/',
                    )
                    clearInterval(id)
                }
                ++cnt > 50 && clearInterval(id)
            }, 200)
        },
    },
    {
        type: 'switch',
        id: 'auto-best-quality',
        name: '自动切换最高画质 (实验功能)',
        description: ['自动画质时也会切换，但仍显示[自动]'],
        noStyle: true,
        enableFn: async () => {
            if (!/\/\d+|\/blanc\/\d+/.test(location.pathname)) {
                return
            }
            if (self !== top) {
                return
            }
            const qualityFn = () => {
                const player =
                    unsafeWindow.livePlayer ||
                    unsafeWindow.EmbedPlayer?.instance
                if (player) {
                    try {
                        const info = player?.getPlayerInfo()
                        const arr = player?.getPlayerInfo().qualityCandidates
                        if (info && arr && arr.length) {
                            let maxQn = 0
                            arr.forEach((v) => {
                                if (v.qn && parseInt(v.qn) > maxQn) {
                                    maxQn = parseInt(v.qn)
                                }
                            })
                            if (
                                maxQn &&
                                info.quality &&
                                maxQn > parseInt(info.quality)
                            ) {
                                player.switchQuality(`${maxQn}`)
                            }
                        }
                    } catch (err) {
                        logger.error('auto-best-quality error', err)
                    }
                }
            }
            setTimeout(qualityFn, 2000)
        },
        enableFnRunAt: 'document-end',
    },
    {
        type: 'switch',
        id: 'live-page-mute-home-player',
        name: '直播首页 播放器自动静音',
        defaultEnable: true,
        noStyle: true,
        enableFn: once(() => {
            if (!(isPageLive() && location.pathname === '/')) {
                return
            }
            const proto = unsafeWindow.HTMLMediaElement.prototype
            const original = Object.getOwnPropertyDescriptor(proto, 'muted')
            if (original?.set && original.configurable) {
                Object.defineProperty(proto, 'muted', {
                    ...original,
                    set(this: HTMLMediaElement, _value: boolean) {
                        if (this instanceof unsafeWindow.HTMLVideoElement) {
                            original.set!.call(this, true)
                            Object.defineProperty(proto, 'muted', original)
                        } else {
                            original.set!.call(this, _value)
                        }
                    },
                })
            }
        }),
    },
    {
        type: 'number',
        id: 'live-page-width',
        name: '修改 页面宽度占比 (0禁用)',
        description: ['推荐范围 85~95'],
        minValue: 0,
        maxValue: 100,
        step: 1,
        defaultValue: 0,
        disableValue: 0,
        addonText: 'vw',
        fn: (value: number) => {
            document.documentElement.style.setProperty(
                '--live-page-width',
                `${value}vw`,
            )
        },
    },
]

// vi: set shiftwidth=4 tabstop=4 expandtab:
