import { Item } from '@src/types/item'

export const channelRcmdItems: Item[] = [
    {
        type: 'switch',
        id: 'channel-hide-danmaku-count',
        name: '隐藏 弹幕数',
        defaultEnable: true,
    },
    {
        type: 'switch',
        id: 'channel-increase-rcmd-list-font-size',
        name: '增大 视频信息字号',
    },
]

// vi: set shiftwidth=4 tabstop=4 expandtab:
