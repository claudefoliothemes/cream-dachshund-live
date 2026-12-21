# Cream Dachshund Live

A live pixel-art theme for the Claude Code desktop app: a cream long-haired dachshund puppy lying on a wooden dock by a sunny lake.

![A pixel-art cream long-haired dachshund puppy with feathery ears and a teal collar lying on a wooden dock in front of a sparkling blue lake with ducklings and a sailboat](assets/preview.gif)

## What it does

- **The puppy.** Chin on its paws, long feathery ears, dark eyes, a black nose, and a teal collar. It blinks, its ears lift in the breeze, and its tail sweeps the boards.
- **The lake behind it.** The water sparkles, a duck leads three ducklings past, a little sailboat crosses under the far shore, clouds drift, and a blue butterfly flutters about.
- **Your pointer.** The puppy's eyes follow it, and so does the butterfly.
- **Press anywhere** and the puppy perks up with its tongue out, wags hard, and sends up hearts.
- **Sound** is off until you turn it on: lapping water, a far-off duck, and a light, happy tune.
- **Where it sits.** The puppy lies low and to the right, clear of the chat.

Use dark mode.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install cream-dachshund-live --marketplace claudefoliothemes/cream-dachshund-live
```

From a shell:

```
claude plugin install cream-dachshund-live --marketplace claudefoliothemes/cream-dachshund-live
```

In the desktop app, click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `claudefoliothemes/cream-dachshund-live`, then **Add plugin**. Restart the app if the theme does not show straight away.

To remove it:

```
claude plugin uninstall cream-dachshund-live
```

## What is in it

| File | What it does |
| --- | --- |
| `hooks/shader.ts` | The whole moving scene, drawn by your graphics card |
| `hooks/scene.js` | A simpler picture of it, for machines where shaders do not play |
| `hooks/register.tsx` | Sets the colors, the backdrop, and the sound |
| `hooks/make-colors.js` | Builds the full color set from a few base colors |

The theme runs no commands and makes no network calls.

## More

The same puppy is also a pet that stands on your message box: Honey, at [claudefolio.com/pets](https://claudefolio.com/pets). The ClaudeFolio collection of themes is at [claudefolio.com/themes](https://claudefolio.com/themes).

## License

MIT. The art is our own.
