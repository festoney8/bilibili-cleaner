// 本配置由 vite css.postcss 调用
export default {
    plugins: {
        // 将全部rem替换为px，避免网页修改html font-size影响tailwind（如直播页）
        // https://github.com/TheDutchCoder/postcss-rem-to-px/issues/4
        '@thedutchcoder/postcss-rem-to-px': {},
    },
}

// vi: set shiftwidth=4 tabstop=4 expandtab:
