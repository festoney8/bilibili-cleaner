// 本配置由 vite css.postcss 调用
// Vite loads this configuration through css.postcss.
export default {
    plugins: {
        // 将全部rem替换为px，避免网页修改html font-size影响tailwind（如直播页）
        // Convert rem to px so site changes to the root font size do not
        // affect Tailwind, particularly on live pages.
        // https://github.com/TheDutchCoder/postcss-rem-to-px/issues/4
        '@thedutchcoder/postcss-rem-to-px': {},
    },
}

// vi: set shiftwidth=4 tabstop=4 expandtab:
