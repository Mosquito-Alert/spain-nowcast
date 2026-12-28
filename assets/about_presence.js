/* The about page of a presence region (tier T2: Spain, John, 27 December 2026): what the estimates are and how they
   are made (the region's words), the files to download (the areas' days, the municipalities' days of the newest year
   by province, the municipalities' years, the maps, and the provisional days when there are), and the dates of the
   data the newest estimates rest on (with the day of the forecast behind the provisional days). */
(function () {
  "use strict";
  const P = window.Portal, t = P.t;
  P.frame("about.html", "about.title");

  Promise.all([P.json("data/latest.json"), P.json("data/spatial.json").catch(() => null), P.csv("data/areas.csv").catch(() => [])])
    .then(([latest, spatial, areas]) => {
      P.status(document.getElementById("status"), latest);
      const years = [].concat(latest.years || []).map(Number).sort(d3.ascending);
      const newest = years[years.length - 1];
      const muniYears = [].concat(latest.muni_daily_years || []).map(Number);
      // the municipalities' days are by province: the newest year's first province stands for the others
      const prov = areas.filter((a) => a.type === "province").map((a) => a.area).sort();
      const mapKey = spatial ? Object.keys(spatial).find((k) => /^map_\d+m$/.test(k)) : null;
      // an inset's map (Spain's Canary Islands) is in a file of its own, below the map's
      const insetFiles = mapKey ? (spatial[mapKey].insets || []).map((e) =>
        t("file.map_inset." + e.id, { link: `<a href="${P.dataUrl(e.geotiff)}">${e.geotiff.replace(/^data\//, "")}</a>` })).join(" ") : "";
      // the areas' days: the newest year's file, the other years' as links below it
      const older = years.filter((y) => y !== newest)
        .map((y) => `<a href="${P.dataUrl(`data/series_areas_${y}.csv`)}">${y}</a>`).join(" · ");
      const files = [["data/areas.csv", "pa.file.areas"],
                     [`data/series_areas_${newest}.csv`, "pa.file.series_areas", older ? t("pa.file.other_years", { links: older }) : ""]]
        .concat(latest.provisional ? [["data/provisional_areas.csv", "pa.file.provisional_areas"]] : [])
        .concat(muniYears.length && prov.length ? [[`data/series_municipalities_${muniYears[muniYears.length - 1]}_${prov[0]}.csv`, "pa.file.series_municipalities"]] : [])
        .concat(spatial ? [["data/municipalities.csv", "file.municipalities"], ["data/geo/municipalities.geojson", "file.geo_municipalities"],
                           [spatial[mapKey].geotiff, "file.map_100m_tif", insetFiles], ["data/spatial.json", "file.spatial"]] : [])
        .concat([["data/latest.json", "pa.file.latest"]]);
      document.getElementById("files").innerHTML = files.map(([href, key, more]) =>
        `<dt><a href="${P.dataUrl(href)}">${href.replace(/^data\//, "")}</a></dt><dd>${t(key, { year: newest })}` +
        (more ? `<br>${more}` : "") + "</dd>").join("");
      const rows = [[t("pa.input.reports"), P.fmtDay(latest.reports_to)], [t("pa.input.weather"), P.fmtDay(latest.last_day)],
                    [t("pa.input.fitted"), P.fmtDay(latest.fitted)]]
        .concat(latest.provisional && latest.provisional.forecast_issued ?
                [[t("pa.input.forecast"), P.fmtDay(latest.provisional.forecast_issued)]] : []);
      document.getElementById("inputs").innerHTML =
        "<tbody>" + rows.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join("") + "</tbody>";
    })
    .catch(P.fail);
})();
