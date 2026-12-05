import { GM_deleteValue, GM_getValue, GM_listValues, GM_setValue } from '$'
import { ref } from 'vue'

export const settingsOpen = ref(false)
const format = 'bilibili-cleaner-settings'
const allowedKey = (key: string) =>
    key.length > 0 &&
    !key.startsWith('__') &&
    !['constructor', 'prototype'].includes(key)

export function exportSettings() {
    const settings = Object.fromEntries(
        GM_listValues()
            .filter(allowedKey)
            .sort()
            .map((key) => [key, GM_getValue(key)]),
    )
    const json = JSON.stringify({ format, version: 1, settings }, null, 2)
    const url = URL.createObjectURL(
        new Blob([json + '\n'], { type: 'application/json' }),
    )
    const link = document.createElement('a')
    link.href = url
    link.download = 'bilibili-cleaner-settings.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function importSettings(text: string) {
    const data = JSON.parse(text)
    if (
        data?.format !== format ||
        data.version !== 1 ||
        !data.settings ||
        typeof data.settings !== 'object' ||
        Array.isArray(data.settings)
    ) {
        throw new Error('Invalid settings file')
    }
    const entries = Object.entries(data.settings)
    const existing = new Set(GM_listValues())
    for (const [key, value] of entries) {
        const previous = GM_getValue(key)
        if (
            !allowedKey(key) ||
            !(
                typeof value === 'string' ||
                typeof value === 'boolean' ||
                Number.isFinite(value) ||
                (Array.isArray(value) &&
                    value.every((item) => typeof item === 'string'))
            ) ||
            (existing.has(key) &&
                (typeof previous !== typeof value ||
                    Array.isArray(previous) !== Array.isArray(value)))
        ) {
            throw new Error('Invalid setting')
        }
    }
    const previous = new Map<string, unknown>()
    try {
        for (const [key, value] of entries) {
            previous.set(key, GM_getValue(key))
            GM_setValue(key, value)
        }
    } catch (error) {
        for (const [key, value] of previous) {
            if (existing.has(key)) GM_setValue(key, value)
            else GM_deleteValue(key)
        }
        throw error
    }
}

// vi: set shiftwidth=4 tabstop=4 expandtab:
