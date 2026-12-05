import { Item } from '@src/types/item'

export const searchSidebarItems: Item[] = [
    {
        type: 'switch',
        id: 'hide-search-page-customer-service',
        name: '隐藏 客服',
        defaultEnable: true,
    },
    {
        type: 'switch',
        id: 'hide-search-page-btn-to-top',
        name: '隐藏 回顶部',
    },
]

// vi: set shiftwidth=4 tabstop=4 expandtab:
