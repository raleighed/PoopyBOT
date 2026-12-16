module.exports = {
    helpf: '(query | index)',
    desc: 'Returns a random image out of the search query, if no index is specified.',
    func: async function (matches, msg) {
        let poopy = this
        let { splitKeyFunc, parseNumber } = poopy.functions
        let { HTTPClientUtils } = poopy.modules

        var word = matches[1]
        var split = splitKeyFunc(word, { args: 2 })
        var query = split[0] ?? ''
        var page = split[1] ?? ''
        var urls = await HTTPClientUtils.fetchImages(query).catch(() => { })

        if (!urls || !urls.length) return word

        var page = parseNumber(page, { dft: Math.floor(Math.random() * urls.length), min: -urls.length, max: urls.length - 1, round: true })
        if (page < 0) page += urls.length

        return urls[page].image
    },
    attemptvalue: 10,
    cmdconnected: 'image'
}
