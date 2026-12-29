export interface Comment {
    username: string
    content: string
    noface: boolean
    callBot: boolean
    callUser: boolean
    callUserOnly: boolean
    level: number
    emojiOnly: boolean
    isUp: boolean
    isLink: boolean
    isMe: boolean
    like: number
    rcount: number
    isPin: boolean
    isNote: boolean
    rpid: string
    parent: string
    mentioned: string[]
}
