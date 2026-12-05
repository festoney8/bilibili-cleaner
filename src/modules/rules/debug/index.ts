import { Group } from '@src/types/collection'
import { debugBasicItems } from './groups/basic'

export const debugGroups: Group[] = [
    {
        name: '日志输出',
        fold: true,
        items: debugBasicItems,
    },
]

// vi: set shiftwidth=4 tabstop=4 expandtab:
