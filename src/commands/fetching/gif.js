module.exports = {
    name: ['gif', 'klipy'],
    args: [{name: "query",required: true,specifarg: false,orig: "<query>"},{name: "page",required: false,specifarg: true,orig: "[-page <number>]"}],
    execute: async function (msg, args) {
        let poopy = this
        let { axios, DiscordTypes } = poopy.modules
        let { navigateEmbed, addLastUrl } = poopy.functions
        let config = poopy.config

        msg.channel.sendTyping().catch(() => { })
        if (args[1] === undefined) {
            await msg.reply('What do I search for?!').catch(() => { })
            return;
        }

        var page = 1
        var pageindex = args.indexOf('-page')
        if (pageindex > -1) {
            page = isNaN(Number(args[pageindex + 1])) ? 1 : Number(args[pageindex + 1]) <= 1 ? 1 : Math.round(Number(args[pageindex + 1])) || 1
            args.splice(pageindex, 2)
        }
        var search = args.slice(1).join(" ");

        var res = await axios(`https://api.klipy.com/v2/search?q=${encodeURIComponent(search)}&key=${process.env.KLIPY_KEY}&limit=100&contentfilter=medium`).catch(() => { })

        if (!res) {
            await msg.reply('Error.').catch(() => { })
            return;
        }

        var results = res.data.results

        if (!results.length) {
            await msg.reply('Not found.').catch(() => { })
            return;
        }

        var number = page
        if (number > results.length) number = results.length;
        if (number < 1) number = 1

        if (!msg.nosend) await navigateEmbed(msg.channel, async (page) => {
            addLastUrl(msg, results[page - 1].media_formats.gif.url)

            if (config.textEmbeds) return `**[${results[page - 1].title}](<${results[page - 1].itemurl}>)**\n\n[GIF](${results[page - 1].media_formats.gif.url})\nGIF ${page}/${results.length}`
            else return {
                title: "KLIPY GIF Search Results For " + search,
                description: `**[${results[page - 1].title}](${results[page - 1].itemurl})**`,
                color: 0x472604,
                footer: {
                    text: "GIF " + page + "/" + results.length
                },
                image: {
                    url: results[page - 1].media_formats.gif.url
                },
                author: {
                    name: msg.author.tag,
                    icon_url: msg.author.displayAvatarURL({ dynamic: true, size: 1024, extension: 'png' })
                }
            }
        }, results.length, msg.member, [
            {
                emoji: '1507804009535246418',
                reactemoji: '❌',
                customid: 'delete',
                style: DiscordTypes.ButtonStyle.Danger,
                function: async (_, __, resultsMsg, collector) => {
                    collector.stop()
                    if (msg.isUserApp) msg.deleteReply().catch(() => { })
                    else resultsMsg.delete().catch(() => { })
                },
                page: false
            }
        ], number, undefined, undefined, undefined, msg)
        return results[page - 1]
    },
    help: {
        name: 'gif/klipy <query> [-page <number>]',
        value: 'Search for a random GIF in KLIPY.\n' +
            'Example usage: p:gif house exploding -page 3'
    },
    cooldown: 2500,
    type: 'Fetching',
    envRequired: ['KLIPY_KEY']
}