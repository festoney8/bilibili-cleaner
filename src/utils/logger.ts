import config from '@src/config'

const startTime: number = performance.now()
let lastTime: number = startTime
let currTime: number = startTime

/**
 * 计时日志wrapper
 * 输出格式: [bili-cleaner] 0.1 / 2.4 ms | XXXXXXXXXXXXXX
 * 第一个时间为上一条日志到本条日志间隔, 第二个时间为页面开启总时长
 * 使用 performance.now() 做精确计时
 *
 * @param loggingFunc console.log等带级别打印日志的函数
 * @returns 返回wrap后的日志函数
 */
const wrapper = (loggingFunc: (..._args: any[]) => void | undefined) => {
    return (...innerArgs: any[]) => {
        currTime = performance.now()
        const during: string = (currTime - lastTime).toFixed(1)
        loggingFunc(
            `[bili-cleaner] ${during} / ${currTime.toFixed(0)} ms |`,
            ...innerArgs,
        )
        lastTime = currTime
    }
}

export const logger = {
    log: wrapper(console.log),
    info: wrapper(console.info),
    error: wrapper(console.error),
    debug: config.isDebugMode ? wrapper(console.debug) : () => {},
}

// vi: set shiftwidth=4 tabstop=4 expandtab:
