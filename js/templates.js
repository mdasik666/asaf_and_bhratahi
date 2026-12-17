// Each design composes independent cover, introduction, date, event and farewell layouts.
const designs = [
  {
    motif: "❦",
    cover: ({ names, day, invite }) => invite + names + day,
    couple: ({ family, portrait, pair, message }) =>
      family + portrait + pair + message,
    date: ({ label, date, clock }) =>
      label + "<article>" + date + clock + "</article>",
    event: ({ images, name, date, info }) =>
      images + "❦" + name + date + "✧" + info,
    close: ({ message, names, parents }) => message + names + parents + "❦",
  },
  {
    motif: "❀",
    cover: ({ names, day }) => names + day,
    couple: ({ portrait, pair, family, message }) =>
      portrait + family + message + pair,
    date: ({ date, clock, label }) => label + date + "❀" + clock,
    event: ({ images, name, date, info }) => name + images + "❀" + date + info,
    close: ({ message, names, parents }) => "❀" + names + message + parents,
  },
  {
    motif: "❉",
    cover: ({ names, day, invite }) => "❉" + invite + names + day,
    couple: ({ family, portrait, pair, message }) =>
      family + "❉" + pair + portrait + message,
    date: ({ date, clock, label }) => label + clock + "❉" + date,
    event: ({ images, name, date, info }) =>
      "✧ ❉ ✧" + name + date + images + info + "❉",
    close: ({ message, names, parents }) => parents + "✧ ❉ ✧" + names + message,
  },
  {
    motif: "—",
    cover: ({ names, day }) => day + "<hr>" + names,
    couple: ({ portrait, pair, message, family }) =>
      split(portrait, family + pair + "<hr>" + message),
    date: ({ date, clock, label }) => split(label + date, clock),
    event: ({ images, name, date, info, num }) =>
      "<em>/ " + num + "</em>" + name + "<hr>" + images + date + info,
    close: ({ message, names, parents }) =>
      split(names, message + "<hr>" + parents),
  },
  {
    motif: "♛",
    cover: ({ names, day }) => "♛" + names + day,
    couple: ({ family, portrait, pair, message }) =>
      message + portrait + family + pair,
    date: ({ date, clock, label }) =>
      label + "<article>♛" + date + "</article>" + clock,
    event: ({ images, name, date, info }) =>
      "♛" + images + name + "<hr>" + date + info,
    close: ({ message, names, parents }) => "♛" + message + parents + names,
  },
  {
    motif: "⚘",
    cover: ({ names, day }) => names + "⚘" + day,
    couple: ({ family, portrait, pair, message }) =>
      family + split(pair, portrait) + message,
    date: ({ date, clock, label }) => label + split(date, clock),
    event: ({ images, name, date, info }) =>
      images + "⚘" + name + info + "<hr>" + date,
    close: ({ message, names, parents }) => names + "⚘" + parents + message,
  },
  {
    motif: "✦",
    cover: ({ names, day, invite }) => invite + "<hr>" + names + "<hr>" + day,
    couple: ({ family, portrait, pair, message }) =>
      split(pair, portrait) + family + message,
    date: ({ date, clock, label }) => label + "✦" + date + "<hr>" + clock,
    event: ({ images, name, date, info, num }) =>
      "✦ " + num + " ✦" + name + date + images + "<hr>" + info,
    close: ({ message, names, parents }) =>
      "✦" + names + "<hr>" + parents + message,
  },
  {
    motif: "✿",
    cover: ({ names, day }) => "<mark>Save the date</mark>" + names + day,
    couple: ({ family, portrait, pair, message }) =>
      split(portrait + family, message + pair),
    date: ({ date, clock, label }) => clock + label + date,
    event: ({ images, name, date, info, num }) =>
      "<mark>Party " + num + "</mark>" + name + images + info + date,
    close: ({ message, names, parents }) => message + "✿" + parents + names,
  },
];
function split(a, b) {
  return a && b
    ? `<div class="split"><div>${a}</div><div>${b}</div></div>`
    : a + b;
}
