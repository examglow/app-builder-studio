export type Notice = { id: string; dramaId: string; title: string; body: string; when: string; unread: boolean };

// Example notices until the app is connected to a real catalogue.
export const notices: Notice[] = [
  { id: "n1", dramaId: "love-and-secrets", title: "Episode 12 is out", body: "Love & Secrets picks up at the engagement party.", when: "2h ago", unread: true },
  { id: "n2", dramaId: "ember-oath", title: "New exclusive", body: "Ember Oath has landed, with 11 episodes free.", when: "5h ago", unread: true },
  { id: "n3", dramaId: "deal-before-dawn", title: "You stopped at episode 6", body: "A Deal Before Dawn is waiting where you left it.", when: "Yesterday", unread: true },
  { id: "n4", dramaId: "crown-of-ash", title: "Finale week", body: "Crown of Ash releases its last four episodes this week.", when: "Mon", unread: false },
  { id: "n5", dramaId: "second-chance-chef", title: "Added to trending", body: "Second Chance Chef is climbing fast.", when: "Sun", unread: false },
];

export const unreadCount = notices.filter((n) => n.unread).length;
