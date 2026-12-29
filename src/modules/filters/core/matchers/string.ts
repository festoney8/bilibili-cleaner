export class StringMatcher {
    private strSet = new Set<string>()

    addParam(value: string): void {
        value = value.trim()
        value && this.strSet.add(value)
    }

    setParam(value: string[]): void {
        this.strSet = new Set(value.map((v) => v.trim()).filter((v) => v))
    }

    match(value: string): boolean {
        return typeof value === 'string' && this.strSet.has(value.trim())
    }
}
