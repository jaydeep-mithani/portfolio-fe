// The one item in Exhibit C that gets more than an evidence bag: a handheld that was still running when
// it was found. Its title, description, skills and links are in src/constants/data.ts, under this id.

export type KeyScreen = {
  id: string;
  label: string;
  /** A few words after the label, in the corner of the handheld's display. */
  hint: string;
  /** The line under the picture in the report. */
  caption: string;
  /** What the desktop picture shows, for people who can't see it. */
  alt: string;
  /** The app on a computer: the report's pictures, and the handheld on anything wider than a phone. */
  wide: string;
  /** The app on a phone, for the handheld's tall display on phones. */
  tall: string;
};

const PICTURES = "/projects/mission-complete";

export const KEY_EVIDENCE = {
  projectId: "missioncomplete",
  pitch:
    "A web app that turns the games you own into missions, with XP, ranks and achievements for playing them.",
  intake: [
    { label: "Condition", value: "Still running when found" },
    { label: "Team", value: "Just the subject" },
    { label: "Tests", value: "1,100+, all passing" },
  ],
  onRecord: [
    "Its 1,100+ automated tests run before any change goes live, and every merge deploys itself.",
    "The API runs on Cloudflare Workers with a PostgreSQL database, inside a budget of 10 ms of computing per request.",
    "Every big decision is written down with its reasons: 38 so far.",
  ],
  // The people in these pictures, Nova and Kestrel, are made up.
  screens: [
    {
      id: "hq",
      label: "HQ",
      hint: "what to play next",
      caption: "HQ: your rank, the games you're playing, and what to play next.",
      alt: "The HQ page: Nova's level and XP at the top, then the covers of the games Nova is playing.",
      wide: `${PICTURES}/hq.webp`,
      tall: `${PICTURES}/phone-hq.webp`,
    },
    {
      id: "game",
      label: "A game's page",
      hint: "where you left off",
      caption: "Every game gets its own page, with your progress and where you left off.",
      alt: "The page of Baldur's Gate III: 34% complete, 55 hours played, and a note about what comes next.",
      wide: `${PICTURES}/game.webp`,
      tall: `${PICTURES}/phone-game.webp`,
    },
    {
      id: "ally",
      label: "Allies",
      hint: "two players, side by side",
      caption: "Two players compared, side by side. Both are made up for these pictures.",
      alt: "Nova versus Kestrel: bars that compare their XP, the games they finished and their hours played.",
      wide: `${PICTURES}/ally.webp`,
      tall: `${PICTURES}/phone-ally.webp`,
    },
    {
      id: "hangar",
      label: "Hangar",
      hint: "every game you own",
      caption: "The hangar holds every game you own. Finished games get a gold edge.",
      alt: "The hangar, open at the finished games: rows of covers, most with a gold edge.",
      wide: `${PICTURES}/hangar.webp`,
      tall: `${PICTURES}/phone-hangar.webp`,
    },
    {
      id: "record",
      label: "Record",
      hint: "ranks, hours and XP",
      caption: "The service record adds up hours, streaks and XP. Shown in the light theme.",
      alt: "The service record: charts of hours played, the state of the collection, and XP earned each week.",
      wide: `${PICTURES}/record.webp`,
      tall: `${PICTURES}/phone-record.webp`,
    },
  ] satisfies KeyScreen[],
};
