import { Item } from '@src/types/item'

export const spaceSidebarItems: Item[] = [
    {
        type: 'switch',
        id: 'hide-space-page-sidebar-feedback',
        name: '隐藏 新版反馈',
        defaultEnable: true,
    },
    {
        type: 'switch',
        id: 'hide-space-page-sidebar-revert',
        name: '隐藏 返回旧版',
    },
]

// vi: set shiftwidth=4 tabstop=4 expandtab:
