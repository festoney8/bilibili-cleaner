import { ISubFilter, SelectorFn } from '@src/types/filter'

export class NumberMaxFilter implements ISubFilter {
    isEnable = false
    private threshold = 0

    enable(): void {
        this.isEnable = true
    }

    disable(): void {
        this.isEnable = false
    }

    setParam(value: number) {
        this.threshold = value
    }

    check(el: HTMLElement, selectorFn: SelectorFn): Promise<void> {
        return new Promise<void>((resolve, reject) => {
            if (this.isEnable) {
                const value = selectorFn(el)
                if (typeof value === 'number' && value > this.threshold) {
                    reject()
                    return
                }
            }
            resolve()
        })
    }
}

// vi: set shiftwidth=4 tabstop=4 expandtab:
