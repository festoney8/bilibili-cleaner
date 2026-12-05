import { Group } from '@src/types/collection'
import { homepageBasicItems } from './groups/basic'
import { homepageLayoutItems } from './groups/layout'
import { homepageRcmdItems } from './groups/rcmd'
import { homepageSidebarItems } from './groups/sidebar'

export const homepageGroups: Group[] = [
    {
        name: '基本功能',
        items: homepageBasicItems,
    },
    {
        name: '首页页面布局',
        items: homepageLayoutItems,
    },
    {
        name: '视频列表',
        items: homepageRcmdItems,
    },
    {
        name: '页面侧栏 小组件',
        items: homepageSidebarItems,
    },
]

// vi: set shiftwidth=4 tabstop=4 expandtab:
