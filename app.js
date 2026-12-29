"use strict";
// The page is complete without this script; it only adds searching and filtering.
const $ = (id) => document.getElementById(id);
const plain = (text) => text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const conferences = [...document.querySelectorAll(".conference")].map((node) => ({
  node,
  years: [...node.querySelectorAll(".year")].map((year) => ({
    node: year,
    papers: [...year.querySelectorAll(".paper")].map((paper) => ({ node: paper, text: plain(paper.textContent) })),
  })),
}));

function filter() {
  const words = plain($("q").value).split(/\s+/).filter(Boolean);
  let total = 0;
  for (const conference of conferences) {
    let inConference = 0;
    for (const year of conference.years) {
      const wanted = (!$("c").value || conference.node.dataset.conference === $("c").value)
        && (!$("y").value || year.node.dataset.year === $("y").value);
      let inYear = 0;
      for (const paper of year.papers) {
        const show = wanted && words.every((word) => paper.text.includes(word));
        paper.node.hidden = !show;
        inYear += show;
      }
      year.node.hidden = !inYear;
      inConference += inYear;
    }
    conference.node.hidden = !inConference;
    total += inConference;
  }
  $("count").textContent = total ? `${total} ${total === 1 ? "paper" : "papers"}` : "No papers match. Try fewer words or another year.";
  const query = new URLSearchParams();
  for (const id of ["q", "c", "y"]) if ($(id).value.trim()) query.set(id, $(id).value.trim());
  history.replaceState(null, "", (query.size ? `?${query}` : location.pathname) + location.hash);
}

const start = new URLSearchParams(location.search);
for (const id of ["q", "c", "y"]) {
  if (start.get(id)) $(id).value = start.get(id);
  $(id).addEventListener("input", filter);
}
$("filters").addEventListener("submit", (event) => event.preventDefault());
$("filters").hidden = false;
if (start.size) filter();
