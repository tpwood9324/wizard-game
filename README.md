# Leybreak

A 3D multiplayer wizard arena game that runs in the browser. Pick a school of magic, fight in teams, and buy new spells between rounds.

**Play:** https://tpwood9324.github.io/wizard-game/

## Playing with friends

1. One player enters a name and hosts a match. The lobby shows a four-letter code.
2. Everyone else opens the same page, enters that code and joins.
3. Everyone picks a school and presses **Ready up**.
4. The host picks the mode and arena, then starts the match once everyone is ready.

The host's browser runs the match, so the host needs to keep the page open. Everyone needs the same version of the game. If a friend can't join, have them reload the page first.

You can also practise alone against bots.

## Modes

- **Team Deathmatch:** each team shares a pool of respawns.
- **Capture the Flag:** bring the enemy flag back to your own.
- **Kill Confirmed:** collect the soul tags fallen wizards leave behind.
- **Free For All:** no teams. First to the kill goal wins the round.

## Changing the game

`index.html` is the whole game, and it is generated. Edit the files in `src/`, then run:

```sh
./build.sh
```

That joins the files in `src/`, in number order, into `index.html`. Commit both.

To try it on your own computer, run `python3 -m http.server` in this folder and open http://localhost:8000.

Three.js and PeerJS load from public CDNs, so the game needs an internet connection.
