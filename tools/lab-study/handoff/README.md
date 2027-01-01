# Lab projects · separate portfolio handoff

## Brief for Claude

Reuse Nitish’s existing [Lab](https://portfolio-iteration-4ps8.vercel.app/lab/04-profile/lab) and the case-study shell. Keep the navigation rail, Lab back link, title, short summary, tags and facts strip. Keep both studies classified as Lab projects. The four interview challenges have their own package.

Open **index.html** locally. It opens on a two-project index. Both studies run offline. Links to the original work require an internet connection. The proposed header and article use the portfolio’s Outfit type and current desktop proportions. At narrow widths the article flows normally and Next project follows the last section. Keep the real site’s routing, theme switch and navigation when integrating. Preserve the originals in source control so the links can point to an archive or be omitted when the new pages replace them.

| Study | Local route | Original | Cover |
| --- | --- | --- | --- |
| Multi-store bottom nav | #swiggy-nav | [Swiggy navigation case](https://portfolio-iteration-4ps8.vercel.app/lab/04-profile/lab/swiggy-nav) | covers/swiggy-nav.png |
| Motion design system | #motion-system | [Motion & interaction system](https://portfolio-iteration-4ps8.vercel.app/lab/04-profile/motion) | covers/motion-system.png |

The covers are 2200 × 1000. Use the cover artwork or the live layers in hero(). Keep the title, brief and facts as real text. The effects run once, with an immediate state under reduced motion.

## Multi-store bottom nav

### Integration brief for Claude

Adapt the new layout around Nitish’s existing Swiggy navigation experiments. **Keep the existing working interactions, icon animations and timing as the source of truth.** Use your current project code for the loop and the five experiments. Keep the store and item handlers wired up inside the layout. This package is a self-contained reference. There is no need to fork the interaction logic or import the offline player into the site.

Keep the page free of video, screen recordings, frame sequences and playback controls for recorded media. The full phone and the two opening bars must respond directly to touch, mouse and keyboard. The static PNG covers are for the project header and index only.

### How the opening works

1. On entry, show Food in both bars. Use the live Card shuffle component twice. Set its first instance to switch instantly. This is a comparison state made with the prototype. The 0 ms label describes that setting only. The second instance uses the original 520 ms shuffle.
2. Let the existing loop alternate between Food and Instamart. In the offline preview, the first switch happens after 1.45 seconds on screen, then every 2.8 seconds. Those holds are for reading. Preserve the timing of the interaction within the loop.
3. Tapping a store or an icon stops automatic switching and takes control of both bars. A selection on either bar should appear in the other. Start loop resumes the demonstration. Pause the loop when the comparison leaves the viewport or the tab is hidden. Start with the loop off for reduced motion.
4. Keep the full phone independent. Its selected store stays in place while the user tries another prototype. Keep the header, facts and cover from this study.

### Full phone

The production experiments already exist under [the Lab study](https://portfolio-iteration-4ps8.vercel.app/lab/04-profile/lab/swiggy-nav). The original files are under /cases/swiggy-nav/proto/ on that deployment. Use the corresponding local modules in the portfolio project.

| Source | Experiment | Controls and behaviour |
| --- | --- | --- |
| p0.html | Foundation | Equal slots and neutral placeholders. Compare Rise, Scale and Glide left. |
| a1.html | Card shuffle | Keep the 520 ms overlap, the passing point and the flat or tilted pivot. |
| a2.html | Directional slide | Keep 380 ms of shared travel. Opposite side selects spec. Same side selects filmstrip. |
| b1.html | Cavity ball | The groove remains centred through edge selections. Keep the original path and 340 ms travel. |
| b2.html | Colour drop | The dot rises for 165 ms and falls for 345 ms. Content changes on impact. |

Place variant controls next to the phone. Map them to the original controls so changing a setting leaves the selected store intact. Preserve the Floating bar and Reduced motion switches. The five store buttons below the phone mirror its tabs. On a smaller screen, wrap the store buttons into two rows.

Keep the Colour drop timing diagram in the third section. Its time slider draws an SVG path mathematically. It illustrates lift, fall and impact. The actual interaction lives in B2. The final examples open Food, Giftables and Scenes in the full phone. Scenes hides the bottom bar while keeping the store tabs accessible.

### Files and checks

- **studies.js** contains the article, live comparison markup, state examples and timing diagram. **style.css** handles desktop and mobile layout.
- **navigation.js** connects the controls to the original prototype events. It also handles the visible loop, manual takeover, reduced motion and keyboard input.
- **demos.js** contains the five experiment bodies adapted from the original Lab for offline use. **assets/rigs.js** contains the original Lottie data. The bundled Lottie player and its MIT licence are for the offline preview. **assets/marks.js** supplies still icon artwork for the cover, diagram and state cards.
- Check a round trip from Food to Instamart and back. Select an icon on each bar, try the same store across variants, switch between floating and docked, and return from Scenes to Giftables. Test reduced motion and a narrow screen.


## Motion design system

### Integration brief for Claude

Place the interaction examples inside the normal component documentation. Each component owns its variants, triggers, state changes, motion tokens and reduced-motion behaviour. The Lab page presents three sample component pages together. In a production design system, reuse the same component and its interaction definition wherever the component appears. The familiar Button, Switch and Stepper controls themselves trigger the previews.

Use **covers/motion-system.png** for the new thumbnail, or use **coverStates()** for its responsive layers. The three views show the success path of the same button. The optional entrance on the detail page and the card hover are CSS animations. Keep the complete sequence readable when still.

### Reading order

1. **The first tap.** Press Filters in either sample to open both drawers. The comparison uses a simulated 250 ms delay on the first example. Availability options work in both. Apply a selection to update the products, or dismiss to discard it.
2. **Component library.** Select Button, Switch or Stepper. The control is live. Its current state, the transition just taken and the corresponding documentation row update together. Select a motion token to trace it in the map. Preserve the current component state when returning.
3. **Trace a token.** Keep the original duration, easing and intent relationships. The map adds examples for retry, switch changes and stepper actions. The new mappings and example curves are proposals for this study. Reuse existing project token definitions wherever available.
4. **Calm or Brisk.** Change the preset, open Filters, then tap Discover or Saved. The tab uses 75% of entry time. The separate preset demo uses the original 260 ms exit. The reference token for dismissal remains 200 ms.
5. **Interruption.** Open and close the drawer during a transition. It changes direction at its current position. Reduced motion preserves the selected state with immediate visual feedback.

Use native controls and state changes throughout. There is no video, recorded sequence or media timeline in the motion study. If the host adds a preview action later, it should dispatch the same events as the control. A selected state must persist until the next event.

### Component behaviour

| Component | Try it | What should happen |
| --- | --- | --- |
| Order button | Tap Place order twice | The first tap enters Pending. Ignore duplicate submissions. Only the response can confirm the order. |
| Order button | Choose Error, place the order and retry | Error exposes Try again. Retry returns to Pending. The simulated retry succeeds. Reset cancels a pending reply. |
| Stock alert switch | Press, release and toggle again while the thumb moves | Press widens the thumb. Release updates the setting. A second tap reverses the current transition. |
| Quantity stepper | Add, increment up to three, then remove all | The first addition expands the control. The count moves up or down. At three, Add stops accepting input. Removing the final item restores Add and preserves keyboard focus. |

The examples are self-contained simulations for this proposal. The button uses a local 1.25 second response so the Pending state can be inspected. Production should use the real response event. The three-item cap is an example constraint. No order, subscription or cart action is sent anywhere.

**Implementation files**

- **component-library.js** defines the components, example state machines, transitions, preview timing, small diagrams and cover layers. The same event handlers drive visual feedback and the highlighted state. **component-states.json** exports the states and token bindings for reference. Keep one authoritative definition when porting.
- **studies.js** builds the page, map, product illustrations, sample drawers and intent links. **style.css** contains visual rules, mobile layouts and motion preferences. Keep semantic controls, keyboard access and visible focus. Check taps during a transition, a pending reset, a failed response and returning to the component library.
- Preserve the existing motion values supplied in the original study. The base examples use 120 ms feedback, 420 ms entry, 200 ms exit, 300 ms continuity and 420 ms celebration. In the interactive preset comparison, Calm uses 420 and 315 ms and Brisk uses 300 and 225 ms for entry and tab movement respectively.
- Keep the existing Multi-store bottom nav experiments and their opening loop intact. The Outfit font and licence are in assets. Neither the portfolio deployment nor the source Figma files were changed.
