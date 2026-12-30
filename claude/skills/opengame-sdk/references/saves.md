# Saves

The SDK has no save service, and OpenGame has no cloud saves yet. A game keeps progress in
the player's browser, in `localStorage` or IndexedDB on the game's own origin. Every
published version plays from the game's one `opengame.gg` address, so storage is still
there for each new version. On a live game the platform clears only the browser's download cache
when a new version first loads, never `localStorage`, IndexedDB or cookies. A takedown or
unpublish clears everything.

## Keys and writes

- **HIGH: one fixed key, named after the game** (`my-game:save`). A build ID, a date or a
  version number in the key is an empty save on every publish.
- When the save's shape changes, keep the key, put a version field inside the value, and
  upgrade old saves instead of resetting them.
- Write as progress happens (a level done, an item bought, a setting changed). A save
  written only from a menu button is lost when the player closes the tab first.
- Wrap every read and write in `try`. Storage blocked by the browser throws, and the game
  keeps playing from memory.

```js
const SAVE_KEY = 'my-game:save'
function loadSave() {
  try {
    const save = JSON.parse(localStorage.getItem(SAVE_KEY) ?? 'null')
    if (save !== null && typeof save === 'object') return save
  } catch {}
  return { v: 1, level: 1 }
}
function writeSave(save) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)) } catch {}
}
```

## Where saves do not carry

- **Private previews.** Each open gets a new temporary `p-` origin, so a preview starts
  with empty storage, keeps nothing for the next one, and shares nothing with the live
  game. An ended preview's address deletes its storage.
- **Experiments.** A player in a version's group plays it from that version's `v-`
  origin, with storage of its own.
- **Other sites.** Browsers keep a frame's storage separate for each site it is embedded
  on, so an embed on another site has its own save.
- **Private windows**, Brave's default for embedded frames (kept until the site's last tab
  closes), Safari deleting a site's data after 7 days without a visit, a player
  clearing site data, another browser or device.

Achievements live on the signed-in player's account and survive all of these. Restore a
milestone from them, such as the furthest level (`og.achievements.list()`), when the local
save is gone, and take the higher of the two.

## Test it

On the published game, opened from its page on opengame.io: make progress, reload, and it
is still there; publish a new version, and it is still there. Never judge saves in a
private preview, which starts empty, or from `curl` of a hostname with no live game, which
answers with a `Clear-Site-Data` header a live game never sends.
