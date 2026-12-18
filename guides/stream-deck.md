---
title: Control Studio's graphics from a Stream Deck
sidebar_label: Stream Deck
sidebar_position: 10.5
description: Step by step, install the OGraf Studio plugin for Stream Deck, then take templates in and out and browse a template set's lanes from the keys.
unlisted: true
---

The OGraf Studio plugin puts Studio's **Live session** on the keys of a Stream Deck. You take the
graphic in, step through it and take it out without touching the mouse. With a template set, the
keys list its lanes and templates with their pictures, and you choose what goes on air from the
device.

The plugin controls the same Live session as Studio's own buttons, the Dock and the Controller.
Whatever shows the session's **Output** link, such as OBS, vMix or CasparCG, follows the keys. To
set that up, see [Put Studio's graphic on air in OBS, vMix and CasparCG](/guides/obs-vmix-casparcg).

This guide covers plugin 0.3.8, which comes with Studio 0.50, and was written with Stream Deck 8.0.

## What you need

- **Windows 10 or later.** The plugin is for Windows only.
- **The Stream Deck app, 7.1 or later**, with a Stream Deck connected.
- **Studio 0.50 on the same computer**, running from the [single-file server](/guides/install).
  The keys reach Studio on this computer only, not over the network.

The plugin brings a ready profile for **Stream Deck +** and for **Stream Deck + XL** (the + XL
profile needs Stream Deck 7.3 or later). On every other model you
[place the keys yourself](#place-the-keys-yourself), which takes a minute.

## 1. Install the plugin {#install}

1. Download
   [`com.zerodensity.ograf-studio.streamDeckPlugin`](https://github.com/zerodensity/ograf-studio/releases/latest/download/com.zerodensity.ograf-studio.streamDeckPlugin).
   It is a separate download on Studio's release page, not part of the Studio file.
2. Open the downloaded file. Stream Deck starts and asks whether to install the plugin. Confirm.
3. On a Stream Deck + or + XL, Stream Deck offers the **OGraf Studio** profile. Accept it. Your
   current profile stays selected, and the new one is added to the profile menu.

The action list now has an **OGraf Studio** category with eight actions.

![The OGraf Studio category in Stream Deck's action list, with its eight actions](/img/guides/stream-deck/stream-deck-actions.webp)

| Action             | What the key does                                                 |
| ------------------ | ----------------------------------------------------------------- |
| **Take In / Next** | Takes a single template in, then advances one Step at each press. |
| **Previous Step**  | Goes back one Step.                                               |
| **Take Out**       | Plays the template's exit.                                        |
| **Browse Choice**  | Shows one lane or one template of a set. Press it to choose it.   |
| **Browse Page**    | Shows the next page of lanes or templates.                        |
| **Browse Back**    | Returns from a lane's templates to the lanes.                     |
| **Take Template**  | Puts the chosen template on air.                                  |
| **Take Lane Out**  | Plays the exit of the chosen lane.                                |

The first three are for a [single template](#single-template). The five others work together on a
[template set](#template-set).

## 2. Open a graphic in Studio {#studio}

Start Studio and open a template or a template set. Studio shares the open document as the Live
session by itself, so there is nothing to export and nothing to switch on.

To watch what the keys do, open **Preview & Export**, choose **Live** and keep **Shared Live**
checked. The preview then shows the same Program as the mixer.

The steps below use **Timer alarms**, a template set that comes with Studio, so you can follow
along: choose **File → New…** and pick it in Project Explorer.

## 3. Choose from a template set {#template-set}

Select the **OGraf Studio** profile in Stream Deck. Its first page, **Template sets**, uses eight
keys. On a Stream Deck + XL they are the top-left group of keys.

A set's lanes are the ones in Studio's **Transitions** pane. Timer alarms has one lane,
**Game timer**, with three templates.

![The Transitions pane in Studio, with the Game timer lane of the Timer alarms set](/img/guides/stream-deck/studio-lanes.webp)

### Pick a lane

The top row lists the set's lanes, one on each key. Press the lane you want.

<img src="/img/guides/stream-deck/keys-lanes.webp" alt="The Template sets page: the Game timer lane on the first key, and Lanes 1/1, Back, Take and Out below" width="560" loading="lazy" />

A lane shows a picture when all of its templates share one. Otherwise it shows a broadcast symbol
above its name, as here.

### Pick a template

The top row now lists the lane's templates with their pictures, and the red key names the lane.
Press a template. A lane with only one template skips this step and chooses it for you.

<img src="/img/guides/stream-deck/keys-templates.webp" alt="The lane's three templates on the top row. The red key reads Out, Game timer" width="560" loading="lazy" />

### Take it, and take it out

The green key now names the template you chose and shows its picture.

<img src="/img/guides/stream-deck/keys-selected.webp" alt="The green key reads Take, Manual countdown, with the template's picture" width="560" loading="lazy" />

- Press green **Take** to put the template on air.
- Press red **Out** to take the lane off air.
- Press another template and **Take** again to replace what is on air in that lane.

Takes and Outs play the set's own transitions and respect its lane rules, exactly as in Studio.

| Key              | What it shows                            | What a press does                                 |
| ---------------- | ---------------------------------------- | ------------------------------------------------- |
| Top row          | Lanes, then the chosen lane's templates  | Chooses that lane or template.                    |
| **Page**         | **Lanes** or **Templates**, and the page | Shows the next page when there are more than fit. |
| **Back**         | **Back**, and **Lanes** inside a lane    | Returns to the lanes.                             |
| **Take** (green) | The chosen template                      | Puts it on air.                                   |
| **Out** (red)    | The chosen lane                          | Plays that lane's exit.                           |

Long names shrink to fit, then end with an ellipsis. Only the text on the key is shortened.

When you open another set in Studio, the keys change to it and your choice is cleared. Choose a lane
and a template again before you take.

## 4. Run a single template {#single-template}

On a Stream Deck + or + XL, swipe the touch strip to the profile's second page, **Single template**.
Swipe back for template sets.

<img src="/img/guides/stream-deck/keys-single.webp" alt="The Single template page: Previous, In / Next and Take Out on the top row" width="560" loading="lazy" />

- **In / Next** takes the template in. Each further press advances one Step.
- **Previous** goes back one Step.
- **Take Out** plays the exit.

Studio may already show the first Step when it shares a template. Press **Take Out** once, then
**In / Next**, to see the entrance from off air.

These three keys are for one template. With a template set open they answer with a warning
triangle: use the Template sets page instead. In the same way, the Template sets page shows
**Open a set** while a single template is open.

## Place the keys yourself {#place-the-keys-yourself}

On a Stream Deck without a ready profile, or to build your own layout, drag actions from the
**OGraf Studio** category onto keys.

**For a single template**, place **Take In / Next**, **Previous Step** and **Take Out**.

**For template sets**, place:

1. Two or more **Browse Choice** keys. They are filled in reading order, left to right and then top
   to bottom. Every extra key shows one more lane or template on a page.
2. One each of **Browse Page**, **Browse Back**, **Take Template** and **Take Lane Out**.

Leave the titles and icons of these keys as they are. The plugin draws each key's name and picture
itself.

If you got no profile offer on a Stream Deck + or + XL, import it by hand: Stream Deck's preferences
can import the matching `.streamDeckProfile` file from the plugin's `profiles` folder.

## If Studio is not on port 4318 {#port}

The keys look for Studio on port `4318`, which is the default. If your Studio's address in the
browser shows another number, such as `localhost:4400`, tell the keys:

1. Select an OGraf Studio key in the Stream Deck app.
2. Type the number in **Studio port**.

For the three single-template keys the port is set on each key. For the template set keys it is
set once: change it on any one of them and all template set keys on that Stream Deck use it.

## What the keys tell you {#feedback}

<img src="/img/guides/stream-deck/keys-waiting.webp" alt="The first choice key while it waits: Loading Studio, Studio Offline and Open a set" width="560" loading="lazy" />

| What you see                        | What it means                                                                                                                                  |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| A checkmark on the key              | Studio accepted the cue.                                                                                                                       |
| A warning triangle on the key       | Studio refused the cue, an earlier cue is still waiting for its answer, or the connection was lost. Look at the output before you press again. |
| **Loading Studio**                  | The keys are connecting. This lasts a moment.                                                                                                  |
| **Studio Offline**                  | Studio is not running on this computer, or it uses another port. See [If Studio is not on port 4318](#port).                                   |
| **Open a set**                      | Studio is running, but it is not sharing a template set with lanes. Open one, or use the [single-template keys](#single-template).             |
| A warning triangle on **Take**      | No template is chosen yet. Press a lane, then a template.                                                                                      |
| A warning triangle on **In / Next** | A template set is open. Use the Template sets page.                                                                                            |

The keys confirm that Studio accepted a cue, not what the viewer sees. Keep the output in sight.

## Good to know

- The plugin uses keys only. Dials and the touch strip stay free for your other actions.
- The actions cannot be placed inside a Stream Deck Multi Action.
- The included profile can be edited like any other. Move the keys, or copy them into your own
  profile.
- When a newer plugin comes with a Studio release, download the file from the same link and open
  it. Your profiles keep their keys.

The reference for the keys is
[Control Shared Live from Stream Deck](/docs/user-guide/live-playout/stream-deck) in the user guide.
