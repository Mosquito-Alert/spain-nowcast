/* The region the pages show: written from regions/spain.yml by scripts/regions/build_portal.sh. */
window.PORTAL_REGION = {
  "id": "spain",
  "tz": "Europe/Madrid",
  "data": "../spain-nowcast-data/",
  "languages": ["en", "ca", "es"],
  "pages": ["index.html", "municipalities.html", "map100.html", "about.html"],
  "measures": ["presence"],
  "season_measure": null,
  "inputs": ["weather", "reports"],
  "basemap": "osm",
  "min_zoom": 5,
  "funding_footer": true,
  "cells": false,
  "muni_series": false,
  "check_trap": false,
  "first_day": "2018-01-01"
};
