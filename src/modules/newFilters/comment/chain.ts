import { Row } from '../core/filter'
import { ReadField } from '../core/rules'
import { Comment } from './types'

// 每轮只使用上一轮结束时隐藏的回复，传播深度与 DOM 顺序无关。
// 连坐属于普通黑名单，白名单可以阻断传播。
export function filterChain(rows: Row<Comment>[], depth: number, exempt: (read: ReadField<Comment>) => boolean) {
    for (let round = 1; round <= depth; round++) {
        const hidden = new Set<string>()
        for (const row of rows) {
            if (!row.hidden) continue
            const id = row.read('rpid')
            if (typeof id === 'string' && id) hidden.add(id)
        }
        if (!hidden.size) break
        let changed = false
        for (const row of rows) {
            if (row.hidden) continue
            const parent = row.read('parent')
            if (parent && hidden.has(parent) && !exempt(row.read)) {
                row.hidden = true
                changed = true
            }
        }
        if (!changed) break
    }
}
