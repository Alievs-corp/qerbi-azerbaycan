# YouTube videos in every section

**Why.** Videos only show under "Foto və video" and on the home page. They should sit next to the subject they belong to, and people sending material should be able to give a YouTube link.

**Design (approved 2026-12-26).**
- The admin video form gets "Harada görünsün?": checkboxes for every page in the menu (home and all of `NAV`). One video can be on several pages; at least one is required.
- A chosen page shows a "Videolar" part at its bottom. Without videos the page is unchanged.
- Existing videos stay on the home page and "Foto və video", which are also ticked for a new video. Home shows the newest 3 of those ticked for it.
- "Material göndər" gets its own optional "YouTube linki" field. A wrong link is refused with a message. The admin sees it in the submission; nothing is published by itself.

- Added the same day at the user's request: the admin forms of an article, a person, a mahal and a village get "YouTube linkləri" (one per line, at most 20); the videos show on that page under the text.
- Changed at the user's request: on the site a YouTube video is a link that opens YouTube in a new tab, not a picture with a player. Uploaded files still play in the page.

**Not included.** Publishing a submitted link in one click.

**Approaches.** (1) A list of sections on the video: one video, many pages, one form. Picked. (2) A separate video list per section: the same video would be added several times.

**Builder's calls.** Sections are stored as page paths in `Video.sections String[]`; the list of choices is made from `NAV`, so a new menu page appears by itself. The submitted link is stored in `Submission.youtube` in its full form. Item videos are kept as codes in `videos String[]` on each table.
