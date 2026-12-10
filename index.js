const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  EmbedBuilder
} = require("discord.js");

const express = require("express");

const app = express();
app.get("/", (req, res) => {
  res.send("NEXCHILL WATCH BOT ONLINE");
});

app.listen(process.env.PORT || 3000);

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const commands = [
  new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Cek status Nexchill Bot"),

  new SlashCommandBuilder()
    .setName("watch")
    .setDescription("Bagikan link Watch Party")
    .addStringOption(option =>
      option
        .setName("link")
        .setDescription("Link Watch Party")
        .setRequired(true)
    )
].map(command => command.toJSON());

client.once("ready", async () => {
  console.log(`NEXCHILL ONLINE: ${client.user.tag}`);

  const rest = new REST({ version: "10" })
    .setToken(process.env.DISCORD_TOKEN);

  try {
    const route = process.env.DISCORD_GUILD_ID
      ? Routes.applicationGuildCommands(
          process.env.DISCORD_CLIENT_ID,
          process.env.DISCORD_GUILD_ID
        )
      : Routes.applicationCommands(
          process.env.DISCORD_CLIENT_ID
        );

    await rest.put(route, { body: commands });
    console.log("Slash commands berhasil didaftarkan!");
  } catch (error) {
    console.error(error);
  }
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === "ping") {
    return interaction.reply("🟢 NEXCHILL WATCH BOT ONLINE!");
  }

  if (interaction.commandName === "watch") {
    const link = interaction.options.getString("link");

    try {
      const url = new URL(link);
      if (!["http:", "https:"].includes(url.protocol)) {
        throw new Error("Invalid URL");
      }
    } catch {
      return interaction.reply({
        content: "❌ Link tidak valid!",
        ephemeral: true
      });
    }

    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle("🎬 NEXCHILL WATCH PARTY")
      .setDescription(
        `Ayo nonton bersama!\n\n[JOIN WATCH PARTY](${link})`
      )
      .setFooter({ text: "NEXCHILL COMMUNITY" });

    return interaction.reply({ embeds: [embed] });
  }
});

client.login(process.env.DISCORD_TOKEN);
