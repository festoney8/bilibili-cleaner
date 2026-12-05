import { unsafeWindow } from '$'
import { logger } from '@src/utils/logger'

class FetchHook {
    private static instance: FetchHook

    // 根据input和init对input进行预处理
    // Preprocess input using the request and its options.
    private preFnArr: ((
        input: RequestInfo | URL,
        init: RequestInit | undefined,
    ) => RequestInfo | URL)[] = []
    // 根据input,init,resp做返回resp前的后处理, 如克隆resp
    // Postprocess the response using input, init and resp, for example by
    // cloning the response.
    private postFnArr: ((
        input: RequestInfo | URL,
        init: RequestInit | undefined,
        resp?: Response,
    ) => Response | void | Promise<Response | void>)[] = []

    private constructor() {
        try {
            this.hook()
        } catch (err) {
            logger.error('hook fetch error', err)
        }
    }

    static getInstance(): FetchHook {
        if (!FetchHook.instance) {
            FetchHook.instance = new FetchHook()
        }
        return FetchHook.instance
    }

    addPreFn(
        fn: (
            input: RequestInfo | URL,
            init: RequestInit | undefined,
        ) => RequestInfo | URL,
    ) {
        this.preFnArr.push(fn)
    }

    addPostFn(
        fn: (
            input: RequestInfo | URL,
            init: RequestInit | undefined,
            resp?: Response,
        ) => Response | void | Promise<Response | void>,
    ) {
        this.postFnArr.push(fn)
    }

    hook() {
        const origFetch = unsafeWindow.fetch
        unsafeWindow.fetch = async (input, init?) => {
            try {
                // 预处理
                // Preprocessing.
                this.preFnArr.forEach((fn) => {
                    input = fn(input, init)
                })
            } catch {
                return origFetch(input, init)
            }
            // 获取resp
            // Get the response.
            let resp = await origFetch(input, init)
            const origResp = resp.clone()
            try {
                // 后处理
                // Postprocessing.
                for (const fn of this.postFnArr) {
                    const ans = await fn(input, init, resp)
                    if (ans) {
                        resp = ans
                    }
                }
            } catch (err) {
                logger.error('fetch hook postFnArr', err)
                return origResp
            }
            return resp
        }
    }
}

const fetchHook = FetchHook.getInstance()
export default fetchHook

// vi: set shiftwidth=4 tabstop=4 expandtab:
