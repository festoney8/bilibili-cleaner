export class NumberMaxMatcher {
    private threshold = 0

    setParam(value: number) {
        this.threshold = value
    }

    match(value: number): boolean {
        return typeof value === 'number' && value > this.threshold
    }
}
