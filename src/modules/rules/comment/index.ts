import { Group } from '@src/types/collection'
import { commentBasicItems } from './groups/basic'

export const commentGroups: Group[] = [
    {
        name: '全站通用 - 评论区',
        fold: true,
        items: commentBasicItems,
    },
]

// vi: set shiftwidth=4 tabstop=4 expandtab:
