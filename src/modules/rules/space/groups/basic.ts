import { Item } from '@/types/item'
import { getPathname, withLang } from '@/utils/pageType'

export const spaceBasicItems: Item[] = [
    {
        type: 'switch',
        id: 'space-page-redirect-to-video',
        name: '打开用户主页 自动跳转到投稿',
        noStyle: true,
        enableFn: () => {
            const userid = getPathname().match(/^\/(\d+)\/?$/)?.[1]
            if (userid) {
                location.href = withLang(`/${userid}/upload/video`)
            }
        },
    },
    {
        type: 'switch',
        id: 'hide-space-page-video-card-danmaku-count',
        name: '隐藏 视频信息 弹幕数',
        defaultEnable: true,
    },
    {
        type: 'switch',
        id: 'increase-space-page-video-card-font-size',
        name: '增大 视频信息 字号',
        defaultEnable: true,
    },
    {
        type: 'switch',
        id: 'hide-space-page-video-card-charge',
        name: '隐藏 充电视频',
    },
]
