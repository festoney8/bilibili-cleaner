/**
 * 等待head出现
 * Wait for head to appear.
 */
export const waitForHead = () => {
    return new Promise<void>((resolve) => {
        if (document.head) {
            resolve()
            return
        }
        const observer = new MutationObserver(() => {
            if (document.head) {
                observer.disconnect()
                resolve()
            }
        })
        observer.observe(document, { childList: true, subtree: true })
    })
}

/**
 * 等待body出现
 * Wait for body to appear.
 */
export const waitForBody = () => {
    return new Promise<void>((resolve) => {
        if (document.body) {
            resolve()
            return
        }
        const observer = new MutationObserver(() => {
            if (document.body) {
                observer.disconnect()
                resolve()
            }
        })
        observer.observe(document, { childList: true, subtree: true })
    })
}

// vi: set shiftwidth=4 tabstop=4 expandtab:
