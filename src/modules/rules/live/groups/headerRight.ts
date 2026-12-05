import { Item } from '@src/types/item'

export const liveHeaderRightItems: Item[] = [
    {
        type: 'switch',
        id: 'live-page-header-avatar',
        name: '隐藏 头像',
    },
    {
        type: 'switch',
        id: 'live-page-header-follow-panel',
        name: '隐藏 关注',
    },
    {
        type: 'switch',
        id: 'live-page-header-platform-service',
        name: '隐藏 平台服务',
    },
    {
        type: 'switch',
        id: 'live-page-header-recharge',
        name: '隐藏 购买电池',
    },
    {
        type: 'switch',
        id: 'live-page-header-bili-download-panel',
        name: '隐藏 下载客户端',
        defaultEnable: true,
    },
    {
        type: 'switch',
        id: 'live-page-header-go-live',
        name: '隐藏 我要开播',
        defaultEnable: true,
    },
]

// vi: set shiftwidth=4 tabstop=4 expandtab:
