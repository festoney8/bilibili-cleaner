import { Item } from '@src/types/item'
import { isPageLive } from '@src/utils/pageType'

export const commonHeaderRightItems: Item[] = [
    {
        type: 'switch',
        id: 'common-hide-nav-right-popovers',
        name: '隐藏 导航栏右侧所有浮窗',
        description: ['打开此开关后无需再开启独立的弹窗开关'],
    },
    {
        type: 'switch',
        id: 'common-hide-nav-avatar',
        name: '隐藏 头像',
    },
    {
        type: 'switch',
        id: 'common-hide-nav-avatar-popover',
        name: '隐藏 头像浮窗',
    },
    {
        type: 'switch',
        id: 'common-hide-navigation-bar-login-popup',
        name: '隐藏 导航栏登录浮窗',
        defaultEnable: false,
    },
    {
        type: 'switch',
        id: 'common-hide-nav-vip',
        name: '隐藏 大会员',
        defaultEnable: true,
    },
    {
        type: 'switch',
        id: 'common-hide-nav-vip-popover',
        name: '隐藏 大会员浮窗',
    },
    {
        type: 'switch',
        id: 'common-hide-nav-message',
        name: '隐藏 消息',
    },
    {
        type: 'switch',
        id: 'common-hide-nav-message-popover',
        name: '隐藏 消息浮窗',
    },
    {
        type: 'switch',
        id: 'common-hide-nav-message-red-num',
        name: '隐藏 消息小红点',
    },
    {
        type: 'switch',
        id: 'common-hide-nav-dynamic',
        name: '隐藏 动态',
    },
    {
        type: 'switch',
        id: 'common-hide-nav-dynamic-popover',
        name: '隐藏 动态浮窗',
    },
    {
        type: 'switch',
        id: 'common-hide-nav-dynamic-red-num',
        name: '隐藏 动态小红点',
    },
    {
        type: 'switch',
        id: 'common-hide-nav-favorite',
        name: '隐藏 收藏',
    },
    {
        type: 'switch',
        id: 'common-hide-nav-favorite-popover',
        name: '隐藏 收藏浮窗',
    },
    {
        type: 'switch',
        id: 'common-nav-favorite-select-watchlater',
        name: '收藏弹出框 自动选中稍后再看',
        noStyle: true,
        enableFn: async () => {
            if (isPageLive()) {
                return
            }
            if (!CSS.supports('selector(:has(*))')) {
                return
            }
            let cnt = 0
            const id = setInterval(() => {
                const ele = document.querySelector(
                    `.right-entry .v-popover-wrap:has(
                        .right-entry__outside[href$="/favlist"]
                    ),
                    .nav-user-center .user-con .item:has(.mini-favorite),
                    .right-entry__main .favorite-entry`,
                )
                if (ele) {
                    clearInterval(id)
                    ele.addEventListener('mouseenter', () => {
                        let innerCnt = 0
                        const watchLaterId = setInterval(() => {
                            const watchlater = document.querySelector(
                                ':is(.favorite-panel-popover, ' +
                                    '.vp-container .tabs-panel) ' +
                                    '.tab-item:nth-child(2)',
                            ) as HTMLElement
                            if (watchlater) {
                                watchlater.click()
                                clearInterval(watchLaterId)
                            } else {
                                innerCnt++
                                innerCnt > 250 && clearInterval(watchLaterId)
                            }
                        }, 20)
                    })
                } else {
                    cnt++
                    cnt > 100 && clearInterval(id)
                }
            }, 200)
        },
        enableFnRunAt: 'document-end',
    },
    {
        type: 'switch',
        id: 'common-hide-nav-history',
        name: '隐藏 历史',
    },
    {
        type: 'switch',
        id: 'common-hide-nav-history-popover',
        name: '隐藏 历史浮窗',
    },
    {
        type: 'switch',
        id: 'common-hide-nav-member',
        name: '隐藏 创作中心',
        defaultEnable: true,
    },
    {
        type: 'switch',
        id: 'common-hide-nav-member-popover',
        name: '隐藏 创作中心浮窗',
    },
    {
        type: 'switch',
        id: 'common-hide-nav-upload',
        name: '隐藏 投稿',
    },
    {
        type: 'switch',
        id: 'common-hide-nav-upload-popover',
        name: '隐藏 投稿浮窗',
    },
]

// vi: set shiftwidth=4 tabstop=4 expandtab:
