import { ISubFilter, SelectorFn } from '@src/types/filter'
import { logger } from '@src/utils/logger'
import { toHalfWidth } from '@src/utils/tool'
import { escapeRegExp } from 'es-toolkit/string'

export class KeywordFilter implements ISubFilter {
    isEnable = false
    private keywordSet = new Set<string>()
    private mergedRegExp: RegExp[] = []

    enable(): void {
        this.isEnable = true
    }

    disable(): void {
        this.isEnable = false
    }

    /**
     * 将关键词或正则列表合并为正则
     * Combine keywords and regex patterns into a single expression.
     */
    private buildRegExp(): void {
        this.mergedRegExp = []
        const validNormalParts = [] // 普通字串、普通正则
        // Plain strings and regular expressions without backreferences.
        const validBackrefParts = [] // 包含反向引用的正则
        // Regular expressions containing backreferences.
        for (let word of this.keywordSet) {
            word = toHalfWidth(word).trim()
            if (word === '' || word === '//' || word === '/') {
                continue
            }
            if (word.startsWith('/') && word.endsWith('/')) {
                word = word.slice(1, -1)
            } else {
                word = escapeRegExp(word)
            }
            if (word.trim() === '') {
                continue
            }
            try {
                new RegExp(word, 'ius') // check syntax

                if (/\\\d|\\k</.test(word.replaceAll('\\\\', ''))) {
                    validBackrefParts.push(word) // check backreference
                } else {
                    validNormalParts.push(word)
                }
            } catch {}
        }
        try {
            if (validNormalParts.length) {
                this.mergedRegExp.push(
                    new RegExp(validNormalParts.join('|'), 'ius'),
                )
            }
            for (const regex of validBackrefParts) {
                this.mergedRegExp.push(new RegExp(regex, 'ius'))
            }
        } catch (err) {
            logger.error('keyword filter build RegExp error', err)
        }
    }

    addParam(value: string): void {
        value = value.trim()
        value && this.keywordSet.add(value)
        this.buildRegExp()
    }

    setParam(value: string[]): void {
        this.keywordSet = new Set(value.map((v) => v.trim()).filter((v) => v))
        this.buildRegExp()
    }

    check(el: HTMLElement, selectorFn: SelectorFn): Promise<void> {
        return new Promise<void>((resolve, reject) => {
            if (this.isEnable) {
                let value = selectorFn(el)
                if (typeof value === 'string') {
                    value = toHalfWidth(value).trim()
                    for (const regex of this.mergedRegExp) {
                        if (regex.test(value)) {
                            reject()
                            return
                        }
                    }
                }
            }
            resolve()
        })
    }
}

// vi: set shiftwidth=4 tabstop=4 expandtab:
