# Osu-lazer Backup

A very simple app to back up your beatmaps into a single JSON file and then download all your maps automatically. The goal is to store your beatmaps as a very small JSON file that you can save anywhere, such as in a Discord message, and restore all your beatmaps if needed. The app can also compare two backup files and download any beatmaps you don't already have.

## What does it do
It looks `client.realm` file from your installation and fetches all of your beatmapSetId's from there. Then it writes into a json file. 

In restore, it iterates over provided file and downloads beatmaps using the [Hinamizawa.ai mirror](https://hinamizawa.ai/osu/beatmaps/).

The mirror is third-party and may change or rate-limit requests. If anything breaks, create an issue.

## ScreenShot

<img src="./media/restore.png">

