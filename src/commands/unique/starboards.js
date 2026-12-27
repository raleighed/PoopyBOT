module.exports = {
    name: ['starboards'],
    args: [{
        name: "option",
        required: true,
        specifarg: false,
        orig: "<option>"
    }],
    subcommands: [{
        name: "list",
        args: [],
        description: "Gets a list of starboards set up in the server."
    },
    {
        name: "info",
        args: [{
            name: "starboardId",
            required: true,
            specifarg: false,
            orig: "<starboardId>",
            "autocompvare": function (interaction) {
                var poopy = this
                return poopy.data.botData.starboards.filter(c => c.guildId == interaction.guild.id).map(c => c.id)
            }
        }],
        description: "Displays the info of the starboard that has been set up with the respective ID."
    },
    {
        name: "add",
        args: [{
            name: "channel",
            required: false,
            specifarg: false,
            orig: "[channel]",
            autocomplete: function (interaction) {
                let poopy = this
                let { Discord } = poopy.modules

                return interaction.guild.channels.cache
                    .filter(c => c.type != Discord.ChannelType.GuildCategory &&
                        c.type != Discord.ChannelType.PublicThread &&
                        c.type != Discord.ChannelType.PrivateThread &&
                        c.type != Discord.ChannelType.AnnouncementThread &&
                        c.type != Discord.ChannelType.GuildDirectory &&
                        c.type != Discord.ChannelType.GuildForum &&
                        c.type != Discord.ChannelType.GuildMedia)
                    .sort((a, b) => a.name.localeCompare(b.name))
                    .map(c => ({ name: c.name, value: c.id }))
            }
        },
        {
            name: "threshold",
            required: false,
            specifarg: false,
            orig: "{threshold}"
        },
        {
            name: "emoji",
            required: false,
            specifarg: false,
            orig: "{emoji (can also be ANY)}"
        },
        {
            name: "keep",
            required: false,
            specifarg: true,
            orig: "[-keep]"
        }],
        description: "Adds a new starboard with the specified threshold and emoji."
    },
    {
        name: "edit",
        args: [{
            name: "starboardId",
            required: true,
            specifarg: false,
            orig: "<starboardId>",
            "autocompvare": function (interaction) {
                var poopy = this
                return poopy.data.botData.starboards.filter(c => c.guildId == interaction.guild.id).map(c => c.id)
            }
        },
        {
            name: "threshold",
            required: false,
            specifarg: false,
            orig: "{threshold}"
        },
        {
            name: "emoji",
            required: false,
            specifarg: false,
            orig: "{emoji (can also be ANY}"
        }],
        description: "Edits the starboard config with the specified ID."
    },
    {
        name: "filter",
        args: [
            {
                name: "starboardId",
                required: true,
                specifarg: false,
                orig: "<starboardId>",
                autocomplete: function (interaction) {
                    let poopy = this
                    return poopy.data.botData.starboards
                        .filter(c => c.guildId == interaction.guild.id)
                        .map(c => c.id)
                }
            },
            {
                name: "type",
                required: true,
                specifarg: false,
                orig: "<whitelist/blacklist>",
                autocomplete: [
                    "whitelist",
                    "blacklist"
                ]
            },
            {
                name: "action",
                required: true,
                specifarg: false,
                orig: "<add/remove>",
                autocomplete: [
                    "add",
                    "remove"
                ]
            },
            {
                name: "channel",
                required: false,
                specifarg: false,
                orig: "[channel]",
                autocomplete: function (interaction) {
                    let poopy = this
                    let { Discord } = poopy.modules

                    return interaction.guild.channels.cache
                        .filter(c => c.type != Discord.ChannelType.PublicThread &&
                            c.type != Discord.ChannelType.PrivateThread &&
                            c.type != Discord.ChannelType.AnnouncementThread)
                        .sort((a, b) => a.name.localeCompare(b.name))
                        .map(c => ({ name: c.name, value: c.id }))
                }
            }
        ],
        description: "Manages the channel whitelist and blacklist of a starboard."
    },
    {
        name: "delete",
        args: [{
            name: "starboardId",
            required: true,
            specifarg: false,
            orig: "<starboardId>",
            "autocompvare": function (interaction) {
                var poopy = this
                return poopy.data.botData.starboards.filter(c => c.guildId == interaction.guild.id).map(c => c.id)
            }
        }],
        description: "Deletes the starboard config from the server."
    }],
    execute: async function (msg, args, opts = {}) {
        var poopy = this
        var data = poopy.data
        var tempdata = poopy.tempdata
        var config = poopy.config
        var vars = poopy.vars
        var bot = poopy.bot
        var { chunkArray, navigateEmbed, generateId, fetchPingPerms, getOption } = poopy.functions
        var { DiscordTypes } = poopy.modules

        if (opts.sourceMsg && msg.author.id != opts.sourceMsg.author.id) {
            await msg.reply("bro").catch(() => { })
            return
        }

        var options = {
            list: async (msg) => {
                var starboardsArray = []
                var serverStarboards = data.botData.starboards.filter(c => c.guildId == msg.guild.id)

                for (var i in serverStarboards) {
                    var starboard = serverStarboards[i]
                    starboardsArray.push(`- **ID:** \`${starboard.id}\` | **Channel:** <#${starboard.channelId}> | **Threshold:** ${starboard.threshold} | **Emoji:** ${starboard.emoji}`)
                }

                if (starboardsArray.length <= 0) {
                    if (!msg.nosend) {
                        if (config.textEmbeds) await msg.reply('No starboards set up for this server.').catch(() => { })
                        else await msg.reply({
                            embeds: [{
                                title: `Starboards for ${msg.guild.name}`,
                                description: 'No starboards set up for this server.',
                                color: 0x472604,
                                footer: {
                                    icon_url: bot.user.displayAvatarURL({
                                        dynamic: true, size: 1024, extension: 'png'
                                    }),
                                    text: bot.user.displayName
                                },
                            }]
                        }).catch(() => { })
                    }
                    return 'No starboards set up for this server.'
                }

                var starboards = chunkArray(starboardsArray, 10)

                if (!msg.nosend) await navigateEmbed(
                    msg.channel, async (page) => {
                        if (config.textEmbeds) return `${starboards[page - 1].join('\n')}\n\nPage ${page}/${starboards.length}`
                        else return {
                            title: `Starboards for ${msg.guild.name}`,
                            description: starboards[page - 1].join('\n'),
                            color: 0x472604,
                            footer: {
                                icon_url: bot.user.displayAvatarURL({
                                    dynamic: true, size: 1024, extension: 'png'
                                }),
                                text: `Page ${page}/${starboards.length}`
                            },
                        }
                    },
                    starboards.length,
                    msg.member,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    msg
                )
                return `${starboards[0].join('\n')}\n\nPage 1/${starboards.length}`
            },

            info: async (msg, args) => {
                if (args[1] == undefined) {
                    await msg.reply('You gotta specify a starboard ID!').catch(() => { })
                    return
                }

                var starboardId = args[1]
                var starboard = data.botData.starboards.find(t => t.id === starboardId && t.guildId === msg.guild.id)

                if (!starboard) {
                    await msg.reply(`No starboard found with that ID in this server.`).catch(() => { })
                    return
                }

                starboard.mode ??= 'blacklist'
                starboard.filter ??= []

                var channels = starboard.filter.map(id => `- <#${id}>`)
                var channelChunks = chunkArray(channels, 10)

                return await navigateEmbed(
                    msg.channel, async (page) => {
                        var response = `**Channel:** <#${starboard.channelId}>\n**Threshold:** ${starboard.threshold}\n**Emoji:** ${starboard.emoji}\n`
                            + `**Filter (${starboard.mode.toCapperCase()}):**${channelChunks.length ? `\n${channelChunks[page - 1].join('\n')}` : ' None.'}`

                        if (config.textEmbeds) return `**Starboard Info (ID: \`${starboard.id}\`)**\n\n${response}`
                        else return {
                            title: `Starboard Info (ID: \`${starboard.id}\`)`,
                            description: response,
                            color: 0x472604,
                            footer: {
                                icon_url: bot.user.displayAvatarURL({
                                    dynamic: true, size: 1024, extension: 'png'
                                }),
                                text: `Page ${page}/${channelChunks.length || 1}`
                            },
                        }
                    },
                    channelChunks.length,
                    msg.member,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    msg
                )
            },

            add: async (msg, args) => {
                if (!(msg.channel.permissionsFor(msg.member).has(DiscordTypes.PermissionFlagsBits.ManageGuild)
                    || msg.channel.permissionsFor(msg.member).has(DiscordTypes.PermissionFlagsBits.ManageMessages)
                    || msg.member.permissions.has(DiscordTypes.PermissionFlagsBits.Administrator)
                    || msg.author.id === msg.guild.ownerId
                    || config.ownerids.includes(msg.author.id))) {
                    await msg.reply('You need to be a moderator to execute that!').catch(() => { });
                    return;
                }

                var keep = getOption(args, 'keep', { n: 0, splice: true, dft: false })

                let channel = msg.channel;

                let channelMatch = args[1] && args[1].match(/^<#(\d+)>$|^(\d{10,})$/)
                if (channelMatch) {
                    let id = channelMatch[1] || channelMatch[2];
                    let found = msg.guild.channels.cache.get(id);
                    if (!found) {
                        await msg.reply('Invalid channel.').catch(() => { });
                        return;
                    }
                    channel = found;
                    args.splice(1, 1);
                }

                let threshold = 3;
                if (args[1] && !isNaN(args[1])) {
                    threshold = Math.max(1, parseInt(args[1]));
                    args.splice(1, 1);
                }

                let emoji = "⭐";
                if (args[1]) {
                    let inputEmoji = args[1].trim();

                    let discordEmojiRegex = /^<a?:[a-zA-Z0-9_]+:[0-9]+>$/;

                    if (inputEmoji.toUpperCase() == "ANY") inputEmoji = "ANY";

                    if (
                        vars.emojiRegex.test(inputEmoji) ||
                        discordEmojiRegex.test(inputEmoji) ||
                        inputEmoji == "ANY"
                    ) {
                        if (data.botData.starboards.find(
                            s => s.channelId == channel.id && s.emoji == inputEmoji
                        )) {
                            await msg.reply('A starboard with that emoji already exists in the channel.').catch(() => { });
                            return;
                        }

                        emoji = inputEmoji;

                        args.splice(1, 1);
                    } else {
                        await msg.reply('Invalid emoji.').catch(() => { });
                        return;
                    }
                }

                let starboardId = generateId(data.botData.starboards.map(s => s.id));

                let newStarboard = {
                    id: starboardId,
                    guildId: msg.guild.id,
                    channelId: channel.id,
                    threshold, emoji, keep,
                    messages: {},
                };

                data.botData.starboards.push(newStarboard)

                tempdata[msg.guild.id][channel.id] ??= {}
                tempdata[msg.guild.id][channel.id].starboardMessages ??= {}

                if (!msg.nosend) {
                    await msg.reply({
                        content: `✅ Added starboard \`${starboardId}\` in <#${channel.id}>.\n` +
                            `-# **Threshold:** ${threshold}\n` +
                            `-# **Emoji:** ${emoji}`,
                        allowedMentions: fetchPingPerms(msg)
                    }).catch(() => { });
                }

                return `✅ Added starboard \`${starboardId}\`.`;
            },

            edit: async (msg, args) => {
                if (!(msg.channel.permissionsFor(msg.member).has(DiscordTypes.PermissionFlagsBits.ManageGuild)
                    || msg.channel.permissionsFor(msg.member).has(DiscordTypes.PermissionFlagsBits.ManageMessages)
                    || msg.member.permissions.has(DiscordTypes.PermissionFlagsBits.Administrator)
                    || msg.author.id === msg.guild.ownerId
                    || config.ownerids.includes(msg.author.id))) {
                    await msg.reply('You need to be a moderator to execute that!').catch(() => { });
                    return;
                }

                if (!args[1]) {
                    await msg.reply('You gotta specify a starboard ID!').catch(() => { });
                    return;
                }

                let starboardId = args[1];
                let starboard = data.botData.starboards.find(
                    s => s.id === starboardId && s.guildId === msg.guild.id
                );

                if (!starboard) {
                    await msg.reply('No starboard found with that ID in this server.').catch(() => { });
                    return;
                }

                let updates = [];

                if (args[2] && !isNaN(args[2])) {
                    let newThreshold = Math.max(1, parseInt(args[2]));
                    starboard.threshold = newThreshold;
                    updates.push(`threshold to **${newThreshold}**`);
                    args.splice(2, 1);
                }

                if (args[2]) {
                    let emojiInput = args[2].trim();
                    let discordEmojiRegex = /^<a?:[a-zA-Z0-9_]+:[0-9]+>$/;

                    if (emojiInput.toUpperCase() == "ANY") emojiInput = "ANY";

                    if (
                        vars.emojiRegex.test(emojiInput) ||
                        discordEmojiRegex.test(emojiInput) ||
                        emojiInput == "ANY"
                    ) {
                        if (data.botData.starboards.find(
                            s => s.channelId == starboard.channelId && s.emoji == emojiInput && s.id != starboardId
                        )) {
                            await msg.reply('A starboard with that emoji already exists in the channel.').catch(() => { });
                            return;
                        }

                        starboard.emoji = emojiInput;

                        updates.push(`emoji to **${emojiInput}**`);
                    } else {
                        await msg.reply('Invalid emoji.').catch(() => { });
                        return;
                    }
                }

                if (updates.length === 0) {
                    await msg.reply('No updates provided.').catch(() => { });
                    return;
                }

                if (!msg.nosend) {
                    await msg.reply({
                        content: `✅ Updated starboard \`${starboardId}\`. (${updates.join(" and ")})`,
                        allowedMentions: fetchPingPerms(msg)
                    }).catch(() => { });
                }

                return `✅ Updated starboard \`${starboardId}\`.`;
            },

            filter: async (msg, args) => {
                if (!(msg.channel.permissionsFor(msg.member).has(DiscordTypes.PermissionFlagsBits.ManageGuild)
                    || msg.channel.permissionsFor(msg.member).has(DiscordTypes.PermissionFlagsBits.ManageMessages)
                    || msg.member.permissions.has(DiscordTypes.PermissionFlagsBits.Administrator)
                    || msg.author.id === msg.guild.ownerId
                    || config.ownerids.includes(msg.author.id))) {

                    await msg.reply('You need to be a moderator to execute that!').catch(() => { })
                    return
                }

                if (!args[1]) {
                    await msg.reply('You gotta specify a starboard ID!').catch(() => { })
                    return
                }

                let starboardId = args[1]

                let starboard = data.botData.starboards.find(
                    s => s.id === starboardId && s.guildId === msg.guild.id
                )

                if (!starboard) {
                    await msg.reply('No starboard found with that ID in this server.').catch(() => { })
                    return
                }

                let type = args[2]?.toLowerCase()
                let action = args[3]?.toLowerCase()

                if (!['whitelist', 'blacklist'].includes(type)) {
                    await msg.reply('You must specify either whitelist or blacklist.').catch(() => { })
                    return
                }

                if (!['add', 'remove', 'list'].includes(action)) {
                    await msg.reply('You must specify add, remove, or list.').catch(() => { })
                    return
                }

                starboard.mode ??= 'blacklist'
                starboard.filter ??= []

                let channelMatch = args[4]?.match(/^<#(\d+)>$|^(\d{10,})$/)

                if (!channelMatch) {
                    await msg.reply('You must specify a valid channel.').catch(() => { })
                    return
                }

                let channelId = channelMatch[1] || channelMatch[2]
                let channel = msg.guild.channels.cache.get(channelId)

                if (!channel) {
                    await msg.reply('Invalid channel.').catch(() => { })
                    return
                }

                if (action === 'add') {
                    starboard.mode = type

                    if (starboard.filter.includes(channel.id)) {
                        await msg.reply(`That channel is already in the ${type}.`).catch(() => { })
                        return
                    }

                    starboard.filter.push(channel.id)
                }

                if (action === 'remove') {
                    starboard.mode = type

                    if (!starboard.filter.includes(channel.id)) {
                        await msg.reply(`That channel isn't in the ${type}.`).catch(() => { })
                        return
                    }

                    starboard.filter = starboard.filter.filter(id => id !== channel.id)
                }

                let response = `✅ ${action === 'add' ? 'Added' : 'Removed'} <#${channel.id}> ${action === 'add' ? 'to' : 'from'} the filter (${type}) of starboard \`${starboardId}\`.`

                await msg.reply({
                    content: response,
                    allowedMentions: fetchPingPerms(msg)
                }).catch(() => { })

                return response
            },

            delete: async (msg, args) => {
                if (!(msg.channel.permissionsFor(msg.member).has(DiscordTypes.PermissionFlagsBits.ManageGuild)
                    || msg.channel.permissionsFor(msg.member).has(DiscordTypes.PermissionFlagsBits.ManageMessages)
                    || msg.member.permissions.has(DiscordTypes.PermissionFlagsBits.Administrator)
                    || msg.author.id === msg.guild.ownerId
                    || config.ownerids.includes(msg.author.id))) {
                    await msg.reply('You need to be a moderator to execute that!').catch(() => { });
                    return;
                }

                if (!args[1]) {
                    await msg.reply('You gotta specify a starboard ID!').catch(() => { });
                    return;
                }

                let starboardId = args[1];
                let index = data.botData.starboards.findIndex(
                    s => s.id === starboardId && s.guildId === msg.guild.id
                );

                if (index === -1) {
                    await msg.reply('No starboard found with that ID in this server.').catch(() => { });
                    return;
                }

                let removed = data.botData.starboards.splice(index, 1)[0];

                if (tempdata[removed.guildId]?.[removed.channelId]?.starboardMessages)
                    delete tempdata[removed.guildId][removed.channelId].starboardMessages;

                if (!msg.nosend) {
                    await msg.reply({
                        content: `✅ Removed starboard \`${removed.id}\` assigned to <#${removed.channelId}>.`,
                        allowedMentions: fetchPingPerms(msg)
                    }).catch(() => { });
                }

                return `✅ Removed starboard \`${removed.id}\`.`;
            }
        }

        if (!args[1]) {
            var instruction = "**list** - Gets a list of starboards set up in the server.\n" +
                "**info** <starboardId> - Displays the info of the starboard that has been set up with the respective ID.\n" +
                "**add** [channel] {threshold} {emoji (can also be ANY)} [-keep] (moderator only) - Sets up a new starboard with the specified threshold and emoji.\n" +
                "**edit** <starboardId> {threshold} {emoji (can also be ANY)} (moderator only) - Edits the starboard config with the specified ID, if it exists.\n" +
                "**filter** <starboardId> <whitelist/blacklist> <add/remove> [channel] (moderator only) - Filters allowed and disallowed channels for a starboard.\n" +
                "**delete** <starboardId> (moderator only) - Deletes the starboard config from the server, if it exists."
            if (!msg.nosend) {
                if (config.textEmbeds) msg.reply(instruction).catch(() => { })
                else msg.reply({
                    embeds: [{
                        title: "Available Options",
                        description: instruction,
                        color: 0x472604,
                        footer: {
                            icon_url: bot.user.displayAvatarURL({
                                dynamic: true, size: 1024, extension: 'png'
                            }),
                            text: bot.user.displayName
                        },
                    }]
                }).catch(() => { })
            }
            return instruction
        }

        if (!options[args[1].toLowerCase()]) {
            await msg.reply('Not a valid option.').catch(() => { })
            return
        }

        return await options[args[1].toLowerCase()](msg, args.slice(1))
    },
    help: {
        name: 'starboards <option>',
        value: 'Allows you to set up custom starboards your server! Use the command alone for more info.'
    },
    cooldown: 2500,
    type: 'Unique'
}
