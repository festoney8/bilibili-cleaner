import { Group } from '@src/types/collection'
import { searchBasicItems } from './groups/basic'
import { searchSidebarItems } from './groups/sidebar'

export const searchGroups: Group[] = [
    {
        name: '基本功能',
        items: searchBasicItems,
    },
    {
        name: '页面右下角 小按钮',
        items: searchSidebarItems,
    },
]

// vi: set shiftwidth=4 tabstop=4 expandtab:
