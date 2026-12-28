# Leybreak

A 3D multiplayer wizard arena game that runs in the browser. Pick a school of magic, fight in teams, and buy new spells between rounds.

**Play:** https://tpwood9324.github.io/wizard-game/

## Playing with friends

1. One player enters a name and hosts a match. The lobby shows a six-letter code.
2. Everyone else opens the same page, enters that code and joins.
3. Everyone picks a school and presses **Ready up**. The lobby shows every wizard on a platform of their own, with their name, class and skin. Press **1** to **9** or **0**, or the buttons under the platforms, to emote. Everyone sees it.
4. The host picks the mode and arena, then starts the match once everyone is ready.

The host's browser runs the match, so the host needs to keep the page open. Each player's own browser draws their view and runs whatever they summon. Everyone needs the same version of the game. If a friend can't join, have them reload the page first.

Nobody starts a match with any spells. Everyone gets 1500 gold and 90 seconds to pick their own (`START_GOLD` and `FIRST_SHOP` in `src/80_game.js`), and the match starts sooner if everyone is ready. Anyone who buys nothing gets the class's usual first spells, the `start` list in `SCHOOLS`, at the normal price.

Between rounds, **Change class** in the shop lets you switch. It starts you over with no spells, no upgrades and the gold a match begins with (`START_GOLD` in `src/80_game.js`).

**Refund** takes back everything you bought since the shop opened, for the full price, and puts your keys back as they were. Anything bought in an earlier round stays. Someone who joins mid-round is given their class's first spells, and can refund those too in the first shop they reach.

The team that loses a round gets 300 extra gold to help it catch up (`ROUND_GOLD` in the same file).

You can also practise alone against bots.

The host can move anybody to the other team with the arrow beside their name (`moveAcross` in `src/80_game.js`). A full team sends a computer wizard back in exchange. If it is full of real players, the host picks who trades places. There are no arrows when teams are random or the mode has none.

## Computer wizards

They play with a person's limits. They only go after somebody they can see in front of them, hear close by or have just been hit by, and otherwise search where they last saw someone. They see your movements slightly late, so a quick change of direction throws off their aim. They let go of the main spell now and then, and think about one other spell at a time.

Each difficulty is one line of numbers in `DIFF` in `src/80_game.js`, with a note above it saying what each number does. The rules are in `src/82_people.js`. To make a difficulty easier, raise `lag` and `err` first.

## Shooting range

**Shooting range** on the title screen is a place to try things out alone. Nothing there goes over the network. Some dummies stand still and some move, and they come back two seconds after they break. Press **B** (or **Class and spells** on screen) to change class, put any spell on any key and raise its rank, all for free. The top of the screen shows your damage a second.

The big board over the firing line has three buttons: change character, change appearance, and unlimited abilities on or off. Aim at one and fire. While abilities are unlimited there are no cooldowns, ultimates are always ready and blood magic costs no health; a main spell keeps its own rate of fire.

The dummies are the list `RANGE_DUMMIES` in `src/59_zrange.js`: add a line there to add one. The rules are in `src/92_zrange.js`.

**Cover row:** stand on the glowing circle at the left end of the firing line. Five dummies face it from behind low, medium and high cover, a pillar and a roof, to show which spells go over, around or down on top. They are the list `COVERS` in `src/59_zyards.js`.

**Sparring ring:** pick a class and a difficulty and fight one computer wizard. Cooldowns are always on there. Walk back over the bridge to stop. The rules are in `src/92_zspar.js`.

**Time trial:** break every target in a part to open its door, and run to the finish. One hit from anything breaks a target, cooldowns are always on, and the ultimate starts empty. The best time for each name and class is kept in your browser. The targets are `COURSE_TARGETS` in `src/59_zyards.js` and the rules are in `src/92_ztrial.js`.

## The Dreamcaller

He attacks through tears in the air with two creatures, **Lull** (dream) and **Dread** (nightmare). A spell marked `lull` in `src/20_zzz_xdream.js` leaves people drowsy for `DROWSY_FOR` seconds, and one marked `dread` hits drowsy people `DROWSY_HURT` harder and wakes them. `wind` is how long a tear glows before the blow. What the spells do is in `src/86_zzzy_dream.js`.

The creatures are sculpted by `tools/dream/sculpt.py`, which writes `src/65_twins_data.js`. A `Limb` (`src/66_zzzzz_twins.js`) is one arm, head or tail that follows a curve from its tear, and `reachIn` puts limbs through tears for a while. Limbs and tears are kept and used again.

**Waking Nightmare** is a summon (`UNIT.twins`), so the caster's own browser runs it. **Dreamscape** (`src/86_zzzy_scape.js`) takes up to `SCAPE_MOST` enemies and the caster to a bedroom far outside the arena. The host decides who goes in and when they wake (`dreamin`, `dreamout`). Whoever is inside draws only the room and everybody else only the arena, the same way the menus have a room of their own (`stepRoom` in `src/94_room.js`). There are four places for it (`SCAPE_N`), so four can happen at once.

What makes it a nightmare is in `src/86_zzzy_terror.js`. The twins hunt whoever was pulled in by themselves: the caster's machine picks a victim and an attack (`stepTerror`) and tells everybody (`terror`). How often is in `TERROR`, how hard is in the `terror…` spells in `src/20_zzz_xdream.js`. The room itself gets worse from start to end (`stepDread`): the light goes red and fails (`DREAD_OUT`), somebody stands closer each time it comes back, the walls breathe and a heartbeat speeds up. That half is only for show, and each machine does it for itself.

## Supports

The **Mask Carver** turns into whichever mask he has on. Press a mask's key to wear it, which changes his main attack and how he moves. It stays on until he swaps it or holds its key to take it off, and its wait starts then. Damage dealt fills one charge that he keeps when he changes masks (`fill` in the numbers). When it is full, the punch key does the finisher of whichever mask is on, and the mask stays on. The bull builds up speed and gores at a full run (`stepRun`), the monkey springs onto people and bounces off (`spring`), and the turtle stores the damage it takes for its next stomp (`soakOf`). The numbers are in `src/20_zzz_tcarver.js`, the bodies in `src/66_zzmasks.js` and the spells in `src/86_zzi_carver.js`.

The **Glassblade** is a melee fighter whose sword is always in pieces. His main spell is three attacks on one key: a tap swipes, a key held for `THRUST_HOLD` seconds thrusts, and a tap in the `SNAP_FOR` seconds after the pieces come home cuts with the whole blade. `glassHands` reads the key, `glassSpell` says which of the three it is, and computer wizards choose in `glassBot`. The Snap meter in the bottom right corner fills as the pieces return. The blade is one shape cut into about a hundred pieces (`bladeShards`), and the graphics card lays them along a line of points, so a new move only has to say where that line goes (`glassMove` in `src/66_zzzx_glass.js`). The host decides what Refraction bends and what Mirror Stance turns back (the `prism` and `mirror` messages). The numbers are in `src/20_zzz_xglass.js` and the spells in `src/86_zzz_xglass.js`.

The **Marrowmender** is a support who floats, wearing whatever is picked in the wardrobe. His ultimate, Looming, turns him into a giant with a body of its own beside the arena, under a solar eclipse. The bone on the weapon page is that body's colour: the movement keys slide the left hand (healing) and the mouse slides the right hand (damage). The numbers are in `src/20_zzz_umender.js`, how he holds himself in `src/66_zzzmender.js`, the giant's body in `src/66_zzzz_giant.js` (sculpted by `tools/giant/sculpt.py`, which writes `src/65_giant_data.js`), the eclipse in `src/86_zzl_eclipse.js`, the spells in `src/86_zzj_mender.js` and Looming in `src/86_zzk_loom.js`.

The **Tea Witch** leaves potions around the arena. A pot holds three cups (`CUPS`) and sends one to anybody on her team within seven metres (`POUR_R`) who needs it, her included. `needsCup` says when that is. It steeps for six seconds (`STEEP_FOR`) and gets up to half again as strong (`STEEP_UP`), and she can have six standing (`POTS_MOST`). The host decides who gets a cup and tells everybody (the `sip` message). Teammates see what is in each pot, even through walls. Enemies see a plain pot whether it is a potion or a trap, and kick potions over by walking into them. Her last potion also flavours what she throws (`DOSE`). The numbers are in `src/20_zzz_vtea.js`, what she carries in `src/66_zzztea.js`, the potions in `src/86_zzm_tea.js` and her ultimate, Storm in a Teacup, in `src/86_zzn_teastorm.js`. The dome swells to take in a Marrowmender who is Looming, and an eclipse or a full moon shines through it. Puddles that do nothing to you are drawn duller.

The **Puzzlewright** turns everything into a puzzle. Her cube solves itself over her left hand between throws (`CUBE_SOLVES` seconds), and a solved one does double damage. **Jigsaw Prison** turns somebody into a flat picture, photographed from their own model at that moment (`photograph` in `src/86_zzq_puzzle.js`), and drops it as four pieces. Nothing can hurt them until they are whole. They slide into the other three pieces to get back, their teammates can fetch them too, and the picture mends itself after five and a half seconds. The same wizard cannot be turned again for `PZ_REST` seconds. **Riddle** and **Scramble** are in the same file. The host decides where pieces and signs go and who has reached them (the `jigset`, `jiggot`, `jigdone`, `ridset` and `ridans` messages). **The Labyrinth** builds two mazes from the seed that comes with the cast, so every machine gets the same walls. A wall's `pass` is the team that walks through it. Her names and numbers are in `src/20_zzz_vupuzzle.js`, her cube and main spells in `src/86_zzp_cube.js`, her defences and movement in `src/86_zzr_tiles.js`, and her ultimates in `src/86_zzs_bigpuzzles.js`.

The **Shadowthief** fights with two bodies. Cast Off sends her shadow along the floor or up a wall (`e.shade`), where it throws what she throws until it is called back or knocked out (`SHADE_HP`, `SHADE_STUN`). Knives that hit the same person from both sides hurt extra. While her shadow is away she casts none, and neither does her Stand-In, which is how to tell. **Pinned** puts a real dagger in the floor that anybody can break, and `leash` keeps the victim near it. **Pickpocket** and **Mutiny** copy the last main spell somebody used (`copyOf`). Spells that throw nothing are copied as knives. **False Door** works out from the arena alone where it comes out (`doorPlan`), and refuses walls thicker than seven metres and spawn rooms. Computer wizards never use it. Shadows are flat cards with a rim of light, drawn the same on every graphics setting. The numbers are in `src/20_zzz_xumbra.js`, the drawings in `src/86_zzz_tshadows.js`, the spells in `src/86_zzz_umbra.js` and her scene in `src/93_scenes_zumbra.js`. **Beast on the Wall** runs along floors and up walls (`beastRun`) to wherever she looks; her machine says where it is and when it bites. Her wolf and crocodile are sculpted by `tools/puppets/sculpt.py`, which writes them, packed, into `src/86_zzz_tpuppets_data.js`; change the sculptor, not the data.

The **Diviner** keeps people from getting hurt instead of healing them. She sends out her crystal ball (`e.orb`), which shows enemies near it through walls every four seconds (`ORB_SEES`), can be shot down (`ORB_HP`) and can be cast from. Scrying Pool puts her own camera in it. Foretold hits, undone deaths, fizzled spells, fulfilled dooms and enemies caught in a Circle of Omens each give Foresight (`cameTrue`), and three of those make her next prophecy half again as strong (`foretell`). Every way of dying goes through `undone` first, which is where Second Chance and her ultimate, The Grand Vision, step in. What her team sees through walls is only drawn on their own screens (`stepSights`). The numbers are in `src/20_zzz_wdiviner.js`, the ball in `src/66_zzzz_diviner.js`, the spells in `src/86_zzp_diviner.js` and the ultimate in `src/86_zzq_vision.js`. The Grand Vision is painted on the sky, behind everything else. If a full moon, an eclipse or the tea dome already has the sky, only the eye opens, smaller and out of its way, and the light stays theirs. The Watcher's eye pushes it aside too. That is `skyShare`; a new ultimate that fills the sky should be added there. **Written in the Stars** stays off the sky: while it lasts, `starSteer` bends her team's main-spell shots toward enemies and `inStars` makes every main spell hit harder.

The **Tileshifter** moves the arena's floor. A raised tile is a small moving floor of its own (`addTile` in `src/51_ztiles.js`), so feet, bodies, sight and shots already know about it, and everything on it goes with it: people, summons, flasks, tags, traps, puddles and marks. Her machine works out where a tile fits (`tileSite`) and tells everybody (the `tile`, `tilego`, `tiledown` and `dial` messages), so every machine holds the same tiles. Nothing goes up on a spawn platform, a flag stand, a jump pad, the hill or a floor that already moves, and tiles stop short of ceilings. One wizard can have 14 up (`SHIFT.most`). Any Tileshifter can lower any raised tile by aiming Raise Tile at it. Things wider than a tile, such as a large fire, stay on the floor around it and still reach whoever is on top. Walls always stand on the arena's own floor: a new kind of wall should be added to `FLOORED` in `src/86_zzt_shift.js`. Something new that lies on the floor and remembers where it is should call `floorCarry` on that spot every step. Her names and numbers are in `src/20_zzz_xshift.js`, her staff in `src/66_zzzz_tilestaff.js`, her spells in `src/86_zzt_shift.js` and The Great Dial in `src/86_zzu_dial.js`. **Checkmate** (`src/86_zzu_mate.js`) is a chessboard that only lies on the floor. Her machine picks each move (`mateMove`) and tells everybody (`chess`), and a piece may only go where it could in chess.

The **Lanternkeeper** and the **Runesmith** mostly help other people. A helping spell goes to the teammate you look at, who is marked with a green ring, or to yourself if nobody is in view. Healing, armour that soaks up damage and boosts all charge the helper's ultimate, and helping somebody within six seconds of their kill pays like an assist. That goes for every class that shields or heals its team.

The Runesmith is the plain healer: what he throws heals, and healing somebody does not need becomes armour (`fixUp` in `src/86_zzh_smith.js`). A Patch Kit is opened by the host, the moment its wearer drops below 45% health.

Their names and numbers are in `src/20_zzz_supports.js` and the rules are in `src/86_zzf_support.js`. The range has two hurt friends to practise on.

## Meters

In the lobby the host can click a computer wizard to give it a class (`openBotPick` in `src/92_select.js`). `BOT_CLASS` in `src/80_game.js` remembers the choice until the host picks Random for it.

The **Maestro** puts his instrument away for the Stanza Whip and the Drumsticks. `e.tool` says which he has out (the last main attack he used), and the props, poses and both attacks are in `src/86_zzo_maestro.js`.

Rage, the Mask Carver's charge, the Runefist's combo and the Maestro's crescendo each have a small meter in the bottom right corner. The thin line under it shows how long until it is lost. Venom, stitches, helpings and hooks stacked on you appear there too, and on anybody else as rows of blocks above their name. All of it is in `src/90_zmeters.js`: a class's own meter goes in `ownMeter`, and something stacked on a target goes in `STACKS`.

## Wardrobe

The wardrobe has whole looks to put on in one press, and pages for building your own: 13 outfits, 32 kinds of headwear, 24 faces, 14 hairstyles, 18 backs, 11 kinds of shoulders, 28 patterns, 8 things for the neck and 8 for the belt. A pattern can glow, be dyed in your other colour, or be stitched in metal.

**Body** switches between male and female. Everything else you are wearing stays on. Every part is drawn once, for the male body, and `src/66_zform.js` refits it to the female one, so new parts fit both without extra work. The table `FORM` at the top of that file sets her proportions.

**Your looks**, at the top of the first page, keeps up to eight looks of your own in this browser (`save.looks`). A saved look is everything except the weapons.

**Familiar** has a small companion that hovers by the left shoulder, and magic that drifts round your feet. Both are only for looks. They are part of the body, so they disappear with it when a wizard turns invisible or changes shape. A familiar's builder may return a function that moves its own joints.

Necklaces and belts measure the outfit underneath (`surface` in `src/66_wardrobe3.js`), so a new outfit needs nothing extra for them to fit.

**Weapon** lists what every class carries, your own class first. Each class remembers its own pick, and picking one shows that class holding it. A class's list is `SKIN.staff.own.<class>`; classes without one carry a staff.

To add a part, put its name at the end of its list in `SKIN` in `src/20_data.js` and its builder at the end of the matching list in `src/66_wardrobe3.js` (outfits are in `src/66_outfits2.js`). Pieces that only need placing go in a `fixed` group, which costs nothing to draw. Only ever add to the end of a list, or saved looks will change. A new kind of part goes at the end of `SKIN` itself.

## Modes

- **Team Deathmatch:** each team shares a pool of respawns.
- **Capture the Flag:** bring the enemy flag back to your own.
- **Kill Confirmed:** collect the soul tags fallen wizards leave behind.
- **Free For All:** no teams. First to the kill goal wins the round.
- **King of the Hill:** a glowing platform travels round the arena. A team scores a point for every second it has the platform to itself. The host picks a new route each round (`hillRoute` in `src/83_zhill.js`), and size, speed and waiting time are at the top of that file.
- **Class Swap:** free for all where every kill turns you into the next class, with a full set of spells and no shop. Everybody climbs the same shuffled order. The two supports are left out because they need a team, and the Riftwalker is left out while there are computer wizards. The rules are in `src/83_zladder.js`.
- **Last Ward:** one to eight players on one side, holding a crystal against waves of creatures. The first waves are gentle. Every one after that is bigger, tougher and quicker, more rifts open (up to four), new kinds of enemy join in, and from wave eight some waves have a twist (`TWISTS`). Every fifth wave has a boss, and from wave twenty they come in pairs. You shop between waves, the crystal gets a fifth of its health back after each one, and the match is over when it breaks. **Waves to survive** can be set to Endless, and your best wave is kept in your browser.

  It is only played in arenas built for it, and those are not offered in any other mode. The first is **The Last Bastion** (`src/59_zzz_bastion.js`): a walled hilltop with four ways in, which open one after another (the stair, the breach, the bridge and the forest path), and a sealed gate that only a boss breaks open. To build another, give it `made: 'last'` in `MAPS`, set `W.ward` to where the crystal stands, and call `lane` for each rift in the order they should open. `bossGate` is optional.

  The number of enemies follows `waveBudget` and the size of the team (`siegeSize`), and `FOE_GROWS` says how much stronger they get. To make it easier or harder, change those two first. It is all in `src/83_zlast.js`. The enemies and bosses are the list `FOES` in `src/86_zzzzz_foes.js`: add a line there, with a body in `UNIT`, to add one.

## What every class has

15 spells: 3 main spells, 2 ultimates, and usually 5 attacks, 3 defences and 2 movement spells. Supports may trade attacks for defences.

The Artificer's Steam Piston is in `src/86_zzz_wpiston.js`. Every spell needs an internal name of its own (the part before the colon in `src/2*.js`), even when two classes show the same name on screen: a second one replaces the first.

The **Swarmcaller**'s Rat King (`UNIT.ratking`) is one body made of ordinary rats, drawn in `src/66_zzzuz_vratking.js`.

## Class groups

Every list of classes is sorted into Damage, Melee, Zone control, Trickster and Support. The groups are only labels: they limit nothing and change no spell. They are set in `src/20_zzzz_roles.js`. A new class goes in with Damage until it is given a group there.

## Class draft

**Class draft** in the match settings is off by default. When it is on, each team votes to ban one to three classes, then the teams take turns picking, and no class is played twice. Banned and taken classes stay that way for class changes between rounds. In the modes without teams everybody votes together, and only a player whose class was banned picks again. It is in `src/83_zdraft.js`.

## Saved builds

The shop's **Saved builds** keep up to four sets of spells, ranks, passives and keys for each class, plus the set from your last match. One press buys everything that is missing, in the order you learned it, for as long as the gold lasts. They are stored in your browser. The code is in `src/91_zbuilds.js`.

## Kill cam, death recap and highlights

When you fall, a panel lists every spell that hit you and what you dealt back, and the kill cam shows your last seconds over your killer's shoulder. Click or press Space to skip it, or turn it off in the settings. It is drawn only on your own screen, from the film each browser already keeps for the play of the match (`src/87_killcam.js`).

After the play of the match, a podium shows the best three wizards and a few silly awards. To add an award, add a line to `FUN` in `src/87_podium.js`.

## Arenas

There are 36 arenas. The host picks one from a screen of pictures, which can be sorted by the mode an arena was built for and by size. The large ones suit full teams, and any arena works in any mode except Last Ward, which has its own. Most of the newer arenas have three levels to fight on and moving parts:

- **Moving parts:** lifts, ferries, turning floors, wheels, siege towers and trains carry you along with them.
- **No stage hazards:** nothing in an arena deals damage. The only danger is falling off, and knocking somebody off makes the kill yours. Trains slide people off the track.
- **Jump pads:** always green, and their arrows point to where they can take you.

**Spawn rooms:** in every arena each team comes back inside a walled room with three doorways and a hatch in the roof. A barrier in each stops every spell from both sides. You are safe inside, cannot cast there, and are walked out after 10 seconds. Outside you have 1.5 seconds of protection, or until you attack, and you cannot go back in. A jump pad at the back throws you out through a fourth barrier in the roof, and that time only starts once you land. The roof is too steep to stand on. It is all in `src/57_rooms.js`, with the times in `HAVEN`. `S.home` and, in the wild arenas, `S.den` build the room and put the flag outside it. `S.home` takes `flag` to move the flag and `room: false` for no room. Free For All leaves the rooms shut.

Everything that moves follows the round clock, so all players see it in the same place.

To add an arena, give it an entry in `MAPS` and a builder in `ARENAS`. `src/56_kit.js` has the pieces and `src/55_moving.js` has the moving parts. `W.pv` is where the wizard stands on the menu screens: pick a spot with about 6 m of clear ground toward +x, +z. `side(K, m)` builds one team's half and mirrors it for the other. Everything solid that stands still can have a hole blown in it (`src/51_bores.js`), with nothing extra to set up. Holes and traps are refused on the platform a team appears on, which is found from `W.spawns`. Its picture on the arena screen is a file in `pictures/arenas/` (400 by 225 WebP), named in `MAP_PIC` in `src/91_mappics.js`. Until it has one, its card shows the colours of its sky.

**Wild arenas:** Emerald Deep, Redcliff Narrows, Skylight Cenote, Elder Redwoods, Frosthorn Valley and Castaway Cove (`src/59_zz_wilds.js`) stand inside cliffs and have ground under all of it, so nobody can fall off. Their rock, paths, trees and plants come from `src/59_zz_wild_kit.js`. `ground` in `MAPS` picks the scan the ground is made of: `turf` or `grit`. In the kit, what is solid is still boxes and cylinders, and the rough shapes drawn over them stay within a hand's width of those.

## Music

Five recordings in `music/`: `lobby` for the title screen and lobby, `select` for choosing a class, the wardrobe and the shop, and `arena-1` to `arena-3` for battles. The host draws one battle song for each match, never the same one twice running, and everyone hears that one. The player is `src/71_music.js`.

To add a battle song, put the file in `music/`, add it to `TRACKS` with its length in seconds, and add its name to `ARENA_SONGS`. For a clean loop, the file needs one full pass followed by the first second of the song again.

The orchestra and percussion are recordings from Versilian Studios' VSCO 2 Community Edition (public domain, CC0). The choir, electric piano, guitars and drum kit are from GeneralUser GS by S. Christian Collins.

## Menu sky

The dusk sky behind the title, lobby, wardrobe and class screens is `SKY` and `SKY_FRAG` in `src/94_room.js`. `SKY` sets where the moon and castle are, how fast the clouds drift and how often a shooting star falls. It stands still for anybody whose computer asks for reduced motion.

## Lighting

Soft shadows, bounced light, light through skin and cloth, rim light, water and waves, mirrors, caustics, mist, corner shading and motion blur are in `src/45_lighting.js`. Moss, grain, depth in the joints of stone (`weathered`) and rust (`RUST`) are in `src/30_tex.js`. The final colours (ACES), vignette and the old TV screen are in `GRADE`, in `src/95_main.js`. `SWELLS` in `src/45_lighting.js` sets the waves of the open sea.

Hit-stop, squash and stretch, and the ring around your feet (health outside, ultimate inside) are in `src/87_zjuice.js`. They are only for the eye and change nothing about the match.

The textures are photo scans from [Poly Haven](https://polyhaven.com) and [ambientCG](https://ambientcg.com), which both give them away under CC0. `tools/make-textures.py` lists which ones and turns them into the files in `textures/`. The files in `textures/hi/` are only loaded on Ultra.

`QUAL` in `src/10_core.js` sets what each graphics setting gets. Low has the soft shadows, skin and rim light. Medium adds grain, corner shading, mist and caustics. High and Ultra add depth in stone, light bouncing between things nearby, motion blur, and mirrors, which draw the arena a second time and are dropped first when a machine struggles.

What keeps this fast is in `src/46_fast.js`. The arena is drawn at about 70% size and built up to full size over several frames (**Smooth edges** in the settings turns that off), depth is drawn first, shadows of things that never move are kept, wizards more than 30 metres away are drawn with fewer pieces, and the textures are packed into BC7 on the graphics card as they load. Anything new that moves in a way of its own may leave a faint trail while upscaling; see `TAA_MOVERS`. Wizards, summoned creatures, the staff in first person, bubbles and the ring at your feet already have their movement followed (`findMovers`).

What reacts to a match is in `src/47_touch.js`: embers, frost and wet ground where spells land (`markGround`), rings in water (`ripple`), grass that bends away from wizards, reflections of the arena you are in, and the close-up cloth, leather, skin and hair of the wizards (`STUFF`).

A sky can have `mist`: 0 for none, 1 for the usual amount, 2 for twice that. New water needs `addPool`, so that light plays on the stone around it and it can be a mirror.

## Playtest tracing (temporary)

On the title screen or in the lobby, the host can press **Tracing off. Click to choose a folder** (Chrome or Edge on a computer). From then on the game saves what it is doing to `leybreak-<date>-<part>.jsonl` files in that folder: frame times and what used them, lag between players, errors with their line in `index.html`, and spells, deaths and phases. Guests on the same version send their own timings to the host, so one folder covers everyone. **F8** marks the moment, for something that looked wrong but gave no error.

To read a session, run `node tools/trace-report.mjs <folder or files>`. It lists errors, marked moments, the worst hitches and what caused them, slow stretches, and lag for each player. Line numbers belong to the version named at the top of the trace.

Nothing is hooked into the game while tracing is off. To remove it, delete `src/96_trace.js` and `tools/trace-report.mjs`, cut this section, and run `./build.sh`.

## Changing the game

`index.html` is the whole game, and it is generated. Edit the files in `src/`, then run:

```sh
./build.sh
```

That joins the files in `src/`, in number order, into `index.html`. Commit both.

To try it on your own computer, run `python3 -m http.server` in this folder and open http://localhost:8000.

Three.js and PeerJS load from public CDNs, so the game needs an internet connection.

The sculpted models are in `models/` and the pictures of the classes and arenas are in `pictures/`, so a new version of the game does not download them again. Both have to sit next to `index.html`, like `textures/` and `music/`. `src/12_files.js` fetches the models, and falls back to the live site for a copy of the page opened straight from a disk. The sculpting tools write the files in `models/` and the lists in `src/` that name them. A class's picture is `pictures/classes/<class>.webp`, named in `PORTRAIT` in `src/91_portraits.js`.

The stone, cloth, metal and wood are pictures in `textures/`, which has to sit next to `index.html`. Without that folder the game still runs, but it paints simpler ones itself, and on some Windows computers that takes over ten seconds.

Nothing is drawn until the graphics driver has finished building its shader (`src/94_zgate.js`), so new effects never freeze the game. To have something ready before it is first seen, pass it to `prime()`.

On some Windows computers Chrome takes about a quarter of a second for each half of every new shader, and stops all drawing now and then while it does. `gaugeDriver()` measures that at the start. There the title screen comes up with only what it shows, the rest is built behind the menus, and whatever is left when somebody goes in to play is finished behind a bar (`startHold`). Shaders are kept by the browser, so this happens once for each new version. Add `?cold` to the address to see what a first visit is like.

The usual cause is the folder where NVIDIA's driver keeps finished shaders. Once a file in it has grown very large, every new shader takes a quarter of a second or more and the game freezes in fights. A web page cannot empty that folder, so `src/94_zslow.js` puts a note on the title screen with the steps, and says on the next visit whether it worked. It only shows on Windows with an NVIDIA card, where the steps are known to help. Add `?slow` to the address to see the note, or `?slow=fixed` for the one that follows.

**Automatic graphics** (`src/11_device.js`, `autoScale()` in `src/95_main.js`). On the first three visits the game times the graphics card for a tenth of a second and starts at Low, Medium or High. Slow fights then lower the resolution, or, when the processor is what holds things up, the number of separate things drawn. What that teaches is kept in `save.device` for two weeks, and picking Automatic in the settings starts over. A computer without a graphics card, such as one running tests, starts at Low: set `q` in the saved settings to test another level.
