---
title: Put Studio's graphic on air in OBS, vMix and CasparCG
sidebar_label: OBS, vMix and CasparCG
sidebar_position: 10
description: Step by step, show OGraf Studio's Live session in OBS, vMix and CasparCG with the Output link, and control it from a dock.
---

From version 0.50, Studio shares the template you have open as a **Live session**. Its **Output**
link is the graphic alone on a transparent page, and it always follows Program. Any mixer that can
show a web page can put that link over its pictures, so there is nothing to export or to copy to
the playout computer.

This guide sets up the same link in three programs:

- [OBS](#obs), with Studio's controls as a dock inside OBS
- [vMix](#vmix)
- [CasparCG](#casparcg)

The steps were checked with OBS Studio 33.0, vMix 30 and CasparCG Server 2.5.1 on Windows.

## Before you start

You need Studio 0.50 running from the [single-file server](/guides/install), with a template or a
template set open. Keep Studio running for as long as the graphic is on air: the mixer shows a page
that Studio serves.

## 1. Copy the Output link in Studio {#links}

1. Open **Preview & Export** and expand **Export**.
2. Find the line **Sharing "…" in the Live session**. Under it are three links.
3. Leave **Interactive preview** unchecked and choose **Copy** beside **Output**.

![Preview & Export in Studio, with the Export section open](/img/guides/playout/studio-preview-export.webp)

![The Live session's three links: Output, Controller and Dock](/img/guides/playout/studio-links.webp)

| Link           | What it is                                                             |
| -------------- | ---------------------------------------------------------------------- |
| **Output**     | The graphic on a transparent page. This is the one the mixer shows.    |
| **Controller** | The full playout page, for a browser on any device.                    |
| **Dock**       | A compact panel with the playout buttons and data fields, for a mixer. |

The link looks like `http://127.0.0.1:4320/output/`. On first launch Studio shares on your local
network, so the copied link carries this computer's network address instead of `127.0.0.1`, and
other computers on the network can use it too. To keep playout on this computer, choose
**Localhost only** in **File → Preferences → Network**. The port is Studio's own port plus two, so
it is `4320` unless you started Studio on another port. The pictures in this guide come from a
Studio on port 4338, which is why their links end in `4340`.

Then put the graphic on air once, so that you can see it arrive in the mixer: in **Preview & Export
→ Playback & actions**, make sure **Shared Live** is checked and press **Take In ▶**.

![Playback & actions, with Shared Live checked and the Take In button](/img/guides/playout/studio-take-in.webp)

## 2. OBS {#obs}

### Add the graphic as a Browser source

1. In **Sources**, select **+**. In **Add Source**, choose **Browser**, then **Add a new Browser**.
   In older versions of OBS, **+** opens a menu: choose **Browser**, give the source a name and
   select **OK**.

   ![Add Source in OBS, with Browser selected](/img/guides/playout/obs-add-source.webp)

2. In the properties window, paste the Output link into **URL**.
3. Set **Width** and **Height** to the template's output size. For a 1920 × 1080 template that is
   `1920` and `1080`. Leave the other settings as they are, and select **OK**.

   ![The Browser source's properties, with the Output link and the template's size](/img/guides/playout/obs-browser-properties.webp)

4. Keep the source above your cameras and videos in the **Sources** list. The graphic now sits over
   the picture.

   ![OBS with the lower third over the camera](/img/guides/playout/obs-graphic-on-air.webp)

To give the source a clearer name, right-click it and choose **Rename**. In the pictures it is
called "OGraf Studio".

### Add Studio's controls as a dock

The **Dock** link puts Take In, Next, Take Out and the template's data fields inside the OBS window.

1. In Studio, choose **Copy** beside **Dock**.
2. In OBS, open **Docks → Custom Browser Docks…**.

   ![The Docks menu in OBS](/img/guides/playout/obs-docks-menu.webp)

3. Type a name under **Dock Name**, paste the Dock link under **URL** and select **Apply**.

   ![Custom Browser Docks, with a dock named OGraf Studio](/img/guides/playout/obs-custom-browser-docks.webp)

4. The dock opens as a small window of its own. Drag it by its title to a side of the OBS window to
   attach it there.

   ![OBS with the Studio dock attached on the right](/img/guides/playout/obs-dock.webp)

The dock has two monitors. The red **Program** row controls what is on air: **Take In ▶**,
**Next ⏭** and **Take Out**, and **Update data** after you edit a field. The green **Preview** row
rehearses on the dock's own copy of the graphic without going on air.
[The Dock](/docs/user-guide/live-playout/dock) describes every control.

On the computer that runs Studio the dock opens directly. On another computer it asks for a pairing
code first: see [Pairing a browser](/docs/user-guide/live-playout/network-and-pairing#pairing-a-browser).

## 3. vMix {#vmix}

1. Select **Add Input**, then **Web Browser** in the list on the left.
2. Paste the Output link into **URL**. Set **Width** and **Height** to the template's output size,
   and select **OK**.

   ![Add Input in vMix, on the Web Browser page](/img/guides/playout/vmix-add-input.webp)

3. The new input shows the graphic on black. That black is transparent. To put the graphic over the
   output, press an overlay number under the input, **1** for example.

   ![vMix with the graphic on overlay 1, over the camera in Output](/img/guides/playout/vmix-overlay.webp)

Leave the overlay on. When the graphic is taken out in Studio the page is empty, so nothing shows,
and the next Take In plays its animation over the output.

To control the graphic next to vMix, open the **Dock** link in a browser window on the same
computer, or on a tablet or a second computer on the network.

## 4. CasparCG {#casparcg}

CasparCG plays the Output link as a web page on a layer above your video.

### Turn on the GPU for web pages

Studio's shader layers need WebGL 2, which CasparCG's page renderer only has with the GPU on. In
`casparcg.config`, inside `<configuration>`, set:

```xml
<html>
    <enable-gpu>true</enable-gpu>
</html>
```

Restart the server after changing the file. Use a 1080 video mode for a 1920 × 1080 template, for
example `<video-mode>1080p5000</video-mode>`.

### Play the link

Send this command from your CasparCG client, with your own Output link:

```text
PLAY 1-20 [HTML] "http://127.0.0.1:4320/output/"
```

`1-20` is channel 1, layer 20. Play your video on a lower layer, 10 for example, and the graphic
sits over it.

![A CasparCG channel with the lower third over the picture](/img/guides/playout/casparcg-channel.webp)

| Command            | What it does                                                         |
| ------------------ | -------------------------------------------------------------------- |
| `CALL 1-20 RELOAD` | Loads the page again, for example when Studio was started afterwards |
| `STOP 1-20`        | Takes the page off the layer                                         |
| `CLEAR 1-20`       | Empties the layer                                                    |

### Load it when the server starts

To have the link ready on every start, add it to the channel's producers in `casparcg.config`:

```xml
<channel>
    <video-mode>1080p5000</video-mode>
    <consumers>
        <!-- your outputs -->
    </consumers>
    <producers>
        <producer id="20">[HTML] http://127.0.0.1:4320/output/</producer>
    </producers>
</channel>
```

To control the graphic, open the **Dock** or the **Controller** link in a browser.

## 5. Control the graphic {#control}

Every one of these acts on the same Live session, so the mixer follows whichever you use:

- **Studio**: **Preview & Export → Playback & actions**, with **Shared Live** checked.
- **The Dock**: inside OBS, or in a browser beside vMix or CasparCG.
- **The Controller**: the full playout page, in a browser on any device on the network.
- **Stream Deck**: the keys of the OGraf Studio plugin. See
  [Control Shared Live from Stream Deck](/docs/user-guide/live-playout/stream-deck).

Opening another document in Studio changes the graphic at the same link. The mixer needs no change.

## If the graphic does not show

| What you see                                | What to check                                                                                                                              |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Nothing at all                              | The graphic is off air. Press **Take In ▶** in Studio or in the Dock. The Output page is empty until then.                                 |
| The page cannot be reached                  | Studio is not running, or its address changed. Copy the link again. With **Localhost only** the address stays the same.                    |
| A black background instead of your pictures | **Interactive preview** was checked when you copied the link. Uncheck it and copy **Output** again.                                        |
| The graphic is small or in the wrong place  | Width and height in the mixer do not match the template's output size.                                                                     |
| Shader layers are missing in CasparCG       | The GPU is off for web pages. See [Turn on the GPU for web pages](#turn-on-the-gpu-for-web-pages).                                         |
| The Dock asks for a code                    | It is open on another computer, or pairing is required on this one. See [Choose who can reach playout](/docs/user-guide/live-playout/network-and-pairing). |

Anyone who can reach the Output link can see the graphic. Share playout on a network you trust.
