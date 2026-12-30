/* The first page of a presence region (tier T2: Spain, John, 27 December 2026): the probability of a report of the
   tiger mosquito day by day, from Mosquito Alert's model with the weather in it (scripts/spain), for the region, each
   autonomous community and each province: the mean over their municipalities where the tiger mosquito is recorded that
   year, weighted by their built-up areas (data/series_areas_<year>.csv, data/areas.csv). The chosen area's days are
   drawn with their 90% interval beside the region's, the year's days of every autonomous community are listed with
   their last day and the year's mean, and the coming days, from the weather forecast, are drawn dashed where there are
   (data/provisional_areas.csv). The values are shown as the regional pages show the probability (P.fmtIndex). The
   choices are kept in the address (#area=ES51&year=2025). */
(function () {
  "use strict";
  const P = window.Portal, t = P.t;
  P.frame("index.html", "pd.title");
  const M = "presence";

  P.json("data/latest.json")
    .then((latest) => {
      P.status(document.getElementById("status"), latest);
      const years = [].concat(latest.years || []).map(Number).sort(d3.ascending);
      let year = +P.getState().year;
      if (!years.includes(year)) year = years[years.length - 1];
      P.yearMenu(years, year, {});
      // the provisional days of the year; with the newest year, also those past its 31 December (in the last days of
      // December and the first of January, the new year has no days of its own yet)
      const newest = years[years.length - 1];
      const provOf = (r) => r.date.getUTCFullYear() === year || (year === newest && r.date.getUTCFullYear() > year);
      return Promise.all([P.csv("data/areas.csv"), P.csv(`data/series_areas_${year}.csv`),
                          latest.provisional ? P.csv("data/provisional_areas.csv").catch(() => []) : Promise.resolve([])])
        .then(([areas, rows, prov]) => init(latest, year, areas, rows, prov.filter(provOf)));
    })
    .catch(P.fail);

  function init(latest, year, areas, rows, prov) {
    const $ = (id) => document.getElementById(id);
    // an area's name in the page's language where the region's words have one (area.<code>), else the file's
    areas.forEach((a) => { if (P.has("area." + a.area)) a.name = t("area." + a.area); });
    const top = areas.find((a) => a.type === "spain") || areas[0];
    // the whole region by its name in the page's language (the region's words; the file has one name for all)
    top.name = t("w.city");
    const byId = new Map(areas.map((a) => [a.area, a]));
    const nameOf = (a) => (byId.get(a) || {}).name || a;
    const byArea = d3.group(rows.filter((r) => r.presence_mean != null), (r) => r.area);
    const provByArea = d3.group(prov, (r) => r.area);
    const ccaa = areas.filter((a) => a.type === "ccaa" && byArea.has(a.area))
      .sort((a, b) => a.name.localeCompare(b.name, P.locale));
    // the provinces of an autonomous community (NUTS 3 codes begin with their community's NUTS 2 code)
    const provincesOf = (c) => areas.filter((a) => a.type === "province" && a.area.slice(0, 4) === c && byArea.has(a.area))
      .sort((a, b) => a.name.localeCompare(b.name, P.locale));
    const f = P.fmtIndex;

    // ---- the area: the region, then each autonomous community with its provinces (a community of one province is
    // listed once) ----
    const st = P.getState();
    let chosen = byArea.has(st.area) ? st.area : top.area;
    const select = $("area");
    select.innerHTML = `<option value="${top.area}">${top.name}</option>` +
      ccaa.map((c) => {
        const ps = provincesOf(c.area);
        const opts = [`<option value="${c.area}">${ps.length > 1 ? t("pd.area.all", { name: c.name }) : c.name}</option>`]
          .concat(ps.length > 1 ? ps.map((p) => `<option value="${p.area}">${p.name}</option>`) : []);
        return `<optgroup label="${c.name}">${opts.join("")}</optgroup>`;
      }).join("");
    select.value = chosen;
    select.addEventListener("change", () => { chosen = select.value; P.setState({ area: chosen === top.area ? null : chosen }); draw(); });

    const series = (a) => P.pick(byArea.get(a) || [], M);
    const provSeries = (a) => P.pick(provByArea.get(a) || [], M);
    const topRows = series(top.area);
    const topByDay = new Map(topRows.concat(provSeries(top.area)).map((r) => [+r.date, r]));
    const last = topRows.length ? topRows[topRows.length - 1].date : null;
    const words = { year, region: top.name, last: last ? P.fmtDay(last) : "–", fitted: P.fmtDay(latest.fitted),
                    reports_to: P.fmtDay(latest.reports_to) };
    $("what-body").innerHTML = t("pd.what_html", words);
    $("note").innerHTML = t("pd.note_html", words);

    function draw() {
      const isTop = chosen === top.area;
      const a = byId.get(chosen) || top;
      const s = series(chosen);
      const n = s.length ? s[s.length - 1].row.municipalities : 0;
      $("series-title").textContent = t("pd.series.title", { area: a.name, year });
      $("series-sub").textContent = t("pd.series.sub", { n: P.fmtNum(n, 0), year }) +
        (isTop ? "" : " " + t("pd.series.sub_ref", { region: top.name })) +
        (provSeries(chosen).length ? " " + t("chart.sub.provisional") : "");
      $("series-legend").innerHTML =
        `<span class="key"><span class="line" style="border-color:${P.COLOR[M]}"></span>${a.name}</span>` +
        (isTop ? "" : `<span class="key"><span class="line" style="border-color:#8c8c8c"></span>${top.name}</span>`);
      P.seriesChart($("chart"), {
        rows: s, prov: provSeries(chosen), measure: M, height: 280, yFormat: (x) => (x === 0 ? "0" : f(x)),
        ref: isTop ? null : topRows, refProv: isTop ? null : provSeries(top.area),
        tip: (d) => t("pd.tip", { date: P.fmtDay(d.date), value: f(d.mean), lo: f(d.lo), hi: f(d.hi) }) +
          (isTop ? "" : "\n" + t("pd.tip.ref", { area: top.name, value: f((topByDay.get(+d.date) || {}).mean) })),
      });
      drawTable();
    }

    // ---- every autonomous community: its last day and the year's mean, highest first; a click chooses it ----
    function drawTable() {
      const lastOf = (c) => { const s = byArea.get(c) || []; return s.length ? s[s.length - 1] : null; };
      const list = ccaa.map((c) => {
        const s = byArea.get(c.area) || [];
        return { a: c, last: lastOf(c.area), mean: d3.mean(s, (r) => r.presence_mean) };
      }).sort((x, y) => d3.descending(x.mean, y.mean));
      $("table-title").textContent = t("pd.table.title", { year });
      $("table-sub").textContent = t("pd.table.sub", { last: words.last });
      $("table").innerHTML =
        `<thead><tr><th>${t("pd.table.area")}</th><th class="num">${t("pd.table.last")}</th>` +
        `<th class="num">${t("pd.table.mean", { year })}</th><th class="num">${t("pd.table.n")}</th></tr></thead><tbody>` +
        list.map((x) => `<tr data-area="${x.a.area}"${x.a.area === chosen ? ' class="chosen"' : ""}>` +
          `<td><a href="#" data-area="${x.a.area}">${x.a.name}</a></td>` +
          `<td class="num">${x.last ? f(x.last.presence_mean) : "–"}</td><td class="num">${f(x.mean)}</td>` +
          `<td class="num">${x.last ? P.fmtNum(x.last.municipalities, 0) : "–"}</td></tr>`).join("") + "</tbody>";
      $("table").querySelectorAll("a[data-area]").forEach((el) => el.addEventListener("click", (e) => {
        e.preventDefault();
        chosen = el.dataset.area; select.value = chosen; P.setState({ area: chosen });
        draw(); $("series-title").scrollIntoView({ behavior: "smooth", block: "start" });
      }));
    }

    draw();
    P.onResize(draw);
  }
})();
