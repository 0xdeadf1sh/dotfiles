# Who the player is

| Situation | `id` | `handle`, `ogNumber` | `avatar` | `signedIn` |
| --- | --- | --- | --- | --- |
| Signed in, with a handle | Stable for this player in this game, on every device | Their public handle and number | Their head, and their outfit if they have one | `true` |
| Signed in, no handle claimed yet | Stable as above | `null` | Their OG, if they have made one | `true` |
| Guest | `null` while accounts are in private testing; otherwise stable in this browser for this game | `null` | `null` | `false` |
| Private preview | `null`. Identity is not offered; scores stay separate from public ones | `null` | `null` | `false` |
| Outside OpenGame, by default | `dev-guest` | `null` | `null` | `false` |
| Outside OpenGame, as a signed-in player | `dev-account` | handle `dev`, number `1` | a sample head and outfit | `true` |

Read the fields where you use them, `og.player.id`, `og.player.handle`,
`og.player.ogNumber`, `og.player.signedIn` and `og.player.avatar`, rather than keeping a
copy: each one is the current player.

Pick the local player with `og.init({ dev: { player: "signed-in" } })` or
`?og-dev-player=signed-in` on the page address; `guest` and `no-handle` work too.

**The private rollout.** While OpenGame accounts are in private testing, a game gets a
signed-in player only for a member who has confirmed they are 18 or older. Everybody
else, signed in or not, plays as a guest with `id: null` and can still save scores
through the page's guest credential. So a game cannot assume a string `id`: key
per-player storage on `id` only when it is one, and keep a guest's progress in the
game's own storage. The local mock's guest has `dev-guest`, so this path runs only on
OpenGame: test the published game signed out.

## When the player arrives

The page answers the SDK's first message with the player, while the game is still
loading. Under the injected global that first message goes out as the script loads,
before the game's own code runs, and a shipped `dist/opengame-global.js` does the same
on OpenGame. With the npm import or `dist/opengame.js` it goes out at `og.init()`.
Either way:

- Call `og.init()` before anything heavy, and subscribe at once: `og.player.onChange`
  and `watchAvatar` call the listener with the current player straight away and again
  on every change.
- Start the work the player needs, such as building "Your OG", as soon as it is known.
  Show it at the first menu. Only the swap into a running scene needs to wait for a
  menu.
- While the page is still confirming the account it sends a pending notice, and `og.init()` waits about
  10 seconds more for it. A guest stays a guest until then;
  `onChange` fires if the account arrives.

OG Clash, 28 Oct 2026: it asked for nothing until its engine reached the title, then
built the OG on a cold worker, so the first menu showed the default character and the
player's own appeared most of a minute later. Starting the build when the player is
known, under the loading screen, fixed it.

## What it is and is not

- The per-game `id` cannot be joined across games: the same person has a different id
  in every game. That is the point of it; do not try to work around it.
- `handle` and `ogNumber` are public profile values, the same across games, sent for
  every signed-in player who has claimed a handle; there is no setting to withhold
  them. A game may show them, link them and recognise a returning handle; say so in
  the game's own copy if it matters to players. Fall back to a guest name when they
  are `null`. They are never a storage key, because they can be
  null for a signed-in player and can change.
- The SDK never gives the game an email, the account's real id, a friends list or a
  browser fingerprint, and a game should never ask for them.
- A guest's id lives in one browser. Clearing site data makes a new guest; only scores
  carry over when a guest signs in.

## Telling the game's own server

A server must not trust `og.player.id` from the game: the player controls the page and can
send any id. For a ban, a rating or a ranked lobby, use a proof OpenGame signs.

1. The server makes a random nonce for each connection (`crypto.randomUUID()`) and sends it.
2. The game answers: `const proof = await og.player.proof({ nonce })`. Read `proof.ok`
   before anything else: when it is true send `proof.value.token`, and when it is false
   there is no `value`, so keep casual play open. It is false where the page offers no
   `player-proof`, and also after a timeout, a rate limit or a change of player. Decide by
   the result, not by `og.capabilities`: `opengame dev` lists no `player-proof` and still
   returns an unsigned proof, so the flow can be tested locally.
3. The server clears the nonce from the connection, then checks:

```js
import { verifyPlayerProof } from '@opengamehq/sdk/verify'
const checked = await verifyPlayerProof(token, { game: 'abcd123456', nonce })
if (checked.ok) admit(checked.player.id)
```

`game` is the public id in the game's `opengame.io/g/<id>` address. The verifier has no
dependencies and runs in a Cloudflare Worker, Node 20 or later, Deno and Bun.
`checked.player.idStrength` is `account` for a signed-in player, one id on every device, or
`browser` for a guest, who gets a new id by clearing their browser, or `visit` inside another
site's embed, where the id ends with the page. A ban on a guest does not
hold, so ask for an account where one has to. Never skip the nonce, never let the client choose
it, and never pass `allowDev` or `allowPreview` in production. A proof says who is playing, not that they play
fairly: the server still decides results.

## Names

Every name the game asks this player for, or shows as theirs, starts as their handle.
That covers a call sign, a trainer name, a player name, a nickname, and their own HUD
label or nameplate. Fill each one from `og.player.handle` inside `og.player.onChange`,
and let the game's own default stand when it is null. The listener runs at once and
again when the page confirms the account late or the player signs in or out. Stop
filling a field once the player edits it, so a name they typed stays. When the game
restores a name the player saved in an earlier session, show that one and do not fill. A
handle is 3 to 20 characters of letters,
digits, `_` and `-`; allow the longest in the field, in the game's own name check and
wherever the name is drawn. Never write the handle into the game's own save as if it
were the player's identity.
Leaderboard entries carry their own `name`; show it as given, and expect `null` on a
few old rows.

## Changes while playing

`og.player.onChange(listener)` fires with the current player at once and again when a
guest signs in, an account changes, or a refreshed session changes what the player
shares. During an account change the
old credentials are removed before the new ones are verified, so read `og.player` in
the callback instead of caching it.

## Asking to sign in

`og.player.requestSignIn()` asks the page to open its own sign-in dialog. Offer it only
when `og.capabilities` includes `identity`, and only from a player's action ("Sign in to
save your score"). The dialog opens over the running game, signs them in, asks for a
handle if the account has none, and moves their guest scores to the account. The game is
never reloaded: `onChange` fires once, with the signed-in player, and the game stays the
guest until then. Do everything that depends on who is playing in that listener (the name, the
sign-in button, `player.stats()`, the OG), and hide your own sign-in button once
`signedIn` is true. A board request still waiting at that moment ends with
`session_changed`; send it again if it matters. If they close the dialog, nothing fires.

Handing the account over can take a few seconds after the dialog closes. Show that time:
`og.player.onSigningIn((signingIn) => ...)` calls back now and on each change, and
`og.player.signingIn` reads it at any time. It is true from the moment the dialog closes
signed in until `onChange` has delivered the account, and false again if the hand-over
fails. Put "Signing you in" on the sign-in button or the name field while it is true.

## The player's OG

`og.player.avatar` is `{ seed, palette, look?, character? }`. `look` (the head) arrives
only when the player is signed in and has made one;
`character` (the body and outfit) arrives only beside a `look`. A guest, and every
player in a private preview, gets null, and then `og.capabilities` has no `avatar`.
With no `look`, draw the game's default.

```js
import { watchAvatar } from '@opengamehq/sdk/avatar'
const stop = watchAvatar(og, avatar => avatar ? useYourOg(avatar) : useDefaultCharacter())
```

`watchAvatar` calls at once and then only when the recipe changes, so a model is not
rebuilt on every session refresh. `readAvatar` names the parts of one recipe. Do not
store the recipe or send it anywhere; a player who changes or deletes their OG expects
the game to follow. Building and showing it is in `opengame-characters`.
