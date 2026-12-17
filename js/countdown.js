function stamp(d, end = false) {
  const start = new Date(d.date + "T" + d.start + ":00" + d.offset);
  if (!end) return start;
  const finish = new Date(d.date + "T" + d.end + ":00" + d.offset);
  return finish <= start ? new Date(+finish + 86400000) : finish;
}
function day(date) {
  return date
    ? new Date(date + "T12:00").toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        year: "numeric",
        day: "numeric",
      })
    : "";
}
function hours(t) {
  if (!t) return "";
  const h = Number(t.slice(0, 2));
  return (h % 12 || 12) + t.slice(2) + (h >= 12 ? " PM" : " AM");
}
function clock(d) {
  const root = document.querySelector(".clock");
  if (!root) return;
  let seconds = Math.max(0, Math.floor((stamp(d) - Date.now()) / 1000)) || 0;
  const parts = [
    Math.floor(seconds / 86400),
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ];
  root.querySelectorAll("b").forEach((node, i) => {
    const number = String(parts[i]).padStart(2, "0");
    if (number !== node.textContent) {
      node.textContent = number;
      if (d.countMotion !== "None" && !reduced)
        node.animate(
          d.countMotion === "Pop"
            ? [{ transform: "scale(.85)" }, { transform: "scale(1)" }]
            : [{ opacity: 0.3 }, { opacity: 1 }],
          350,
        );
    }
  });
}
function calendar(d) {
  const utc = (date) =>
    date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const clean = (s) => s.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Vowly//Wedding//EN",
    "BEGIN:VEVENT",
    "UID:" +
      d.date +
      "-" +
      encodeURIComponent(d.groom + d.bride) +
      "@vowly.local",
    "DTSTAMP:" + utc(new Date()),
    "DTSTART:" + utc(stamp(d)),
    "DTEND:" + utc(stamp(d, true)),
    "SUMMARY:" + clean(d.groom + " & " + d.bride + " — Wedding"),
    "LOCATION:" + clean([d.venue, d.address].filter(Boolean).join(", ")),
    "DESCRIPTION:" + clean(d.ceremony + " " + d.maps),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ];
  const enc = new TextEncoder();
  const result = lines
    .map((line) => {
      let out = "",
        chunk = "";
      for (const c of line) {
        if (enc.encode(chunk + c).length > 74) {
          out += chunk + "\r\n ";
          chunk = "";
        }
        chunk += c;
      }
      return out + chunk;
    })
    .join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([result], { type: "text/calendar;charset=utf-8" }),
  );
  link.download = "wedding.ics";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 3000);
}
