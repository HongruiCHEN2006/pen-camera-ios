# Phase 5: Even G2 question delivery

## Goal

While the native Pen Camera app stays in the foreground:

```text
D7WN TCP stream over forced Wi-Fi
    -> OpenAI over forced cellular
    -> complete, previously unseen questions
    -> loopback-only HTTP relay on 127.0.0.1:8765
    -> Even Hub plugin
    -> short answers followed by full questions in a continuous G2 document
```

The native app and the Even plugin do not share process memory. The native app owns camera TCP, cellular OpenAI calls, API-key storage, notifications, Apple Vision OCR, and the original black-screen detection flow. The Even plugin owns answer/OCR presentation, course and upload-mode selection, persisted reading position, a contextual menu, and temple scrolling. Settings selected on G2 are sent to the native app through the loopback relay.

## Routing

- Camera traffic remains forced to the Wi-Fi interface at `192.168.169.1:6123`.
- OpenAI traffic remains forced to the cellular interface, because the camera AP has no internet connection.
- The Even plugin reads results from `127.0.0.1`, which is phone-local and does not use either external route.
- The relay binds only to loopback and returns CORS headers required by the Even App WebView.

## Question content

The structured `opening` field now contains the complete reconstructed printed question, not a shortened opening phrase. It includes all readable conditions, formulas, code, table values, text-representable diagram labels, and answer choices. The answer remains separate.

The plugin uses `@evenrealities/pretext` to measure the G2 firmware's glyph widths and fixed line height. Internally it produces screen-sized viewports, but presents them as one continuous document without question/page navigation or page-number UI.

The first viewport also reports the camera stream connection state. Battery is
optional because the D7WN protocol has no verified battery command: the native
app forwards a percentage only if a device-info JSON response exposes a known
battery field with a value from 0 through 100.

The header always shows the selected course profile, upload mode, and G2 app
version. While a non-black batch is being captured, the viewport shows the image
count and the latest Apple Vision `.accurate` English OCR result at an approximate
version of its original normalized position. OCR runs once for every distinct JPEG
saved by the existing one-second sampler. In both upload modes, the G2 OCR preview
is redrawn at most once every two seconds; all one-second OCR frames remain in the
native batch. Black frames never run OCR.

During black confirmation and upload, the viewport reports the current black-frame
verdict, whether upload has started/finished, and the number of images collected.
As soon as an answer batch is available, device/status and configuration text are
hidden so only the quick answers followed by the complete questions and answers
use the full display height.

The configuration header is omitted from quick-answer and full-answer viewports so
the complete G2 display height is available for answer text. It remains visible on
idle, capture, OCR preview, upload-status, and settings views.

The fixed G2 firmware text font does not contain the generic Unicode combining
overline glyph. In the CS 0447 profile, the prompt and G2 display therefore
canonicalize Boolean overbar notation to ASCII `NOT(...)`, preserving the bar's
scope with parentheses instead of showing a missing glyph as blank space.

`Images` mode sends the saved original JPEGs to OpenAI; OCR is preview-only.
`Apple Vision` mode sends chronological OCR blocks with normalized positions and
confidence instead of image data. Both modes OCR the exact same saved screenshots.

## Controls

- Swipe down/up: scroll the continuous answer document.
- Single click: advance approximately one screen.
- Double-click: show the system exit confirmation.
- Contextual menu: select course model, select `Images`/`Apple Vision` upload mode,
  scroll up/down, clear locally stored answers, or refresh.

## Physical test

1. Install native build `0.26.0` and the private `Pen-Camera-G2.ehpk` build.
2. Open **Pen Camera** from the glasses menu. Leave it waiting for the phone relay.
3. On iPhone, join `Nax_5cf097da7367`, keep cellular data enabled, and open the native Pen Camera app.
4. Start the live stream, then tap **Start G2 Analysis**.
5. Capture a question and cover the lens for the two black-frame confirmations.
6. Confirm the glasses show every brief answer first, followed by the complete questions and detailed answers.
7. Use temple swipe/click controls to scroll the continuous document without page-number navigation.
8. Confirm OpenAI still succeeds while the iPhone reports that the camera Wi-Fi has no internet connection.

## Status

- **VERIFIED**: native AP live video and forced Wi-Fi/cellular split routing on the physical iPhone.
- **VERIFIED after CI passes**: Swift relay types, full-question prompt, existing parsers, and iOS build.
- **VERIFIED locally after `npm run pack`**: Even plugin TypeScript, Vite build, manifest, and `.ehpk` packaging.
- **UNKNOWN until physical test**: Even App access to the loopback relay while its WebView is backgrounded behind the native app.
