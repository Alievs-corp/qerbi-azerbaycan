# Ads placed from the admin panel

**Why.** Partners' and sponsors' ads (mostly video) should be placed without a programmer, on several pages at once.

**Design (approved 2026-12-27).**
- Panel section "Reklamlar". An ad has: a name, an uploaded video or a picture, an optional link opened on click, "Harada görünsün?" (one or more places), optional first and last day, active or not.
- Wide places (4:1): home page 1 (after the sections strip) and 2 (before "Son yeniliklər"). Tall places (1:2): the list of mahals, every mahal page, every village page, in a column on the right. On phones and narrow screens the column goes below the content.
- The form states the recommended shape of each place.
- Video plays muted, by itself and in a loop, with a pause button.
- Several ads in one place: each page load shows one of them, at random. No ad: the page looks as it did before.
- No visible "Reklam" word over an ad (removed at the user's request); screen readers still hear the part named so.

- Added the same day at the user's request: every page of the site is a choice, with a wide place under its cover and a tall one in a column on the right. The home page keeps its two wide places and has no column. The privacy page says there may be ads.
- Added the same day at the user's request: the video can also be a link from YouTube, TikTok, Instagram or Facebook, short share links included. It plays in the network's own player, loaded only once the ad is on screen. YouTube and TikTok start by themselves, silently; Instagram and Facebook wait for a press. The ad's link is then under the player. The privacy page names these services.

**Not included.** View and click statistics.

**Approaches.** (1) A table of its own with a list of places, reusing the upload of video files: picked. (2) A flag on `Video`: mixes ads into the video lists. (3) An outside ad network: loses control over what is shown and needs outside scripts, which the site blocks.

**Builder's calls.** Dates are Baku days, both ends included. A video starts only when it is on screen, and not by itself for people who ask for less motion. An ad keeps its own shape (the user wanted neither empty edges nor cut ones): the frame follows the video, and only its height is limited in a wide place. An ad's file must be spared by the daily clean-up of unsent files.
