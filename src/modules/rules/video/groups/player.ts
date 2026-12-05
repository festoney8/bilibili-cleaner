import { Item } from '@src/types/item'
let loginPopupObserver: MutationObserver | undefined

export const videoPlayerItems: Item[] = [
    {
        type: 'switch',
        id: 'video-page-auto-close-login-popup',
        name: '自动关闭 登录弹窗并续播',
        description: [
            '自动关闭播放过程中出现的登录弹窗',
            '恢复因登录弹窗而暂停的视频',
        ],
        defaultEnable: false,

        enableFnRunAt: 'document-end',

        enableFn: () => {
            // Prevent duplicate observers
            if (loginPopupObserver) {
                return
            }

            const isEnabled = () =>
                document.documentElement.hasAttribute(
                    'video-page-auto-close-login-popup',
                )

            let lastPausedVideo: HTMLVideoElement | null = null
            let lastPauseTime = -Infinity

            const closeLoginPopup = () => {
                if (!isEnabled()) {
                    return
                }

                // Find the login popup's close button
                const closeButton = document.querySelector<HTMLElement>(
                    '.bili-mini-content-wp .bili-mini-close-icon',
                )

                // Ignore missing or hidden popups
                if (!closeButton || !closeButton.getClientRects().length) {
                    return
                }

                // Find the video inside the player
                const video = document.querySelector<HTMLVideoElement>(
                    '.bpx-player-container video',
                )

                // Only handle recent playback interruptions
                if (
                    !video ||
                    !video.paused ||
                    video.ended ||
                    video !== lastPausedVideo ||
                    performance.now() - lastPauseTime > 1000
                ) {
                    return
                }

                // Avoid processing the same pause repeatedly
                lastPausedVideo = null

                // Close the login popup
                closeButton.click()

                console.log('[Cleaner] Login popup closed')

                // Allow the popup to finish closing
                window.setTimeout(() => {
                    if (
                        isEnabled() &&
                        video.isConnected &&
                        video.paused &&
                        !video.ended
                    ) {
                        video.play().catch((error) => {
                            console.warn(
                                '[Cleaner] Failed to resume video:',
                                error,
                            )
                        })
                    }
                }, 300)
            }

            // Debounce checks triggered by DOM changes
            let checkTimer: number | undefined

            const scheduleCheck = () => {
                if (!isEnabled() || checkTimer !== undefined) {
                    return
                }

                checkTimer = window.setTimeout(() => {
                    checkTimer = undefined
                    closeLoginPopup()
                }, 100)
            }

            // Record when the video becomes paused
            document.addEventListener(
                'pause',
                (event) => {
                    if (
                        isEnabled() &&
                        event.target instanceof HTMLVideoElement &&
                        event.target.closest('.bpx-player-container') &&
                        !event.target.ended
                    ) {
                        lastPausedVideo = event.target
                        lastPauseTime = performance.now()

                        scheduleCheck()
                    }
                },
                true,
            )

            // Monitor dynamically created login popups
            loginPopupObserver = new MutationObserver(scheduleCheck)

            loginPopupObserver.observe(document.body, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeFilter: ['class', 'style', 'hidden'],
            })

            scheduleCheck()
        },
    },
    {
        type: 'switch',
        id: 'video-page-hide-bpx-player-bili-guide-all',
        name: '隐藏 一键三连',
    },
    {
        type: 'switch',
        id: 'video-page-hide-bpx-player-bili-vote',
        name: '隐藏 投票',
    },
    {
        type: 'switch',
        id: 'video-page-hide-bpx-player-bili-qoe-feedback',
        name: '隐藏 播放效果调查',
        defaultEnable: true,
    },
    {
        type: 'switch',
        id: 'video-page-hide-bpx-player-bili-score',
        name: '隐藏 评分',
    },
    {
        type: 'switch',
        id: 'video-page-hide-bpx-player-bili-score-sum',
        name: '隐藏 评分总结',
    },
    {
        type: 'switch',
        id: 'video-page-hide-bpx-player-bili-clock',
        name: '隐藏 打卡',
    },
    {
        type: 'switch',
        id: 'video-page-hide-bpx-player-bili-cmtime',
        name: '隐藏 心动',
        defaultEnable: true,
    },
    {
        type: 'switch',
        id: 'video-page-hide-bpx-player-bili-cmd-shrink',
        name: '隐藏 迷你弹窗',
    },
    {
        type: 'switch',
        id: 'video-page-hide-bpx-player-bili-reserve',
        name: '隐藏 视频预告',
    },
    {
        type: 'switch',
        id: 'video-page-hide-bpx-player-bili-link',
        name: '隐藏 视频链接',
    },
    {
        type: 'switch',
        id: 'video-page-hide-bpx-player-cmd-dm-wrap',
        name: '隐藏 播放器内所有弹窗 (强制)',
        description: ['启用本项时 无需开启上述功能'],
    },
    {
        type: 'switch',
        id: 'video-page-hide-bpx-player-top-left-title',
        name: '隐藏 全屏时 播放器内标题',
    },
    {
        type: 'switch',
        id: 'video-page-hide-bpx-player-top-left-music',
        name: '隐藏 视频音乐链接',
    },
    {
        type: 'switch',
        id: 'video-page-hide-bpx-player-top-left-follow',
        name: '隐藏 左上角 关注UP主',
        defaultEnable: true,
    },
    {
        type: 'switch',
        id: 'video-page-hide-bpx-player-top-issue',
        name: '隐藏 右上角 反馈按钮',
        defaultEnable: true,
    },
    {
        type: 'switch',
        id: 'video-page-hide-bpx-player-state-wrap',
        name: '隐藏 视频暂停时大Logo',
    },
    {
        type: 'switch',
        id: 'video-page-hide-bpx-player-ending-related',
        name: '隐藏 播放结束后视频推荐',
    },
    {
        type: 'switch',
        id: 'video-page-hide-bpx-player-dialog-wrap',
        name: '隐藏 弹幕悬停点赞/复制/举报',
    },
    {
        type: 'switch',
        id: 'video-page-bpx-player-bili-high-icon',
        name: '隐藏 高赞弹幕前点赞按钮',
    },
    {
        type: 'switch',
        id: 'video-page-bpx-player-bili-dm-vip-white',
        name: '彩色渐变弹幕 变成白色',
    },
    {
        type: 'switch',
        id: 'video-page-bpx-player-bili-dm-normal-white',
        name: '普通彩色弹幕 变成白色',
    },
]

// vi: set shiftwidth=4 tabstop=4 expandtab:
