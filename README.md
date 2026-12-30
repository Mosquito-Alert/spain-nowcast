# Spain mosquito nowcast

Daily estimates of the probability that the tiger mosquito (*Aedes albopictus*) is reported through Mosquito Alert in
Spain, for Spain as a whole, for each autonomous community and province, and for each municipality where the species is
recorded, with maps by municipality and at 1 km, from 2018 on. The site,
[labs.mosquitoalert.com/spain-nowcast](https://labs.mosquitoalert.com/spain-nowcast/), shows them as charts and maps,
in English, Catalan and Spanish. This repository holds the site's code; every estimate it has published is in
[Mosquito-Alert/spain-nowcast-data](https://github.com/Mosquito-Alert/spain-nowcast-data), with a description of each
file. The site is a preview: it is still being built, and its pages and wording may change. The estimates are updated
every day; the days after the last day of AEMET's station record, and the six days ahead, are provisional, estimated
from the municipal forecasts of the Agencia Estatal de Meteorología (AEMET).

This is the second generation of Mosquito Alert's estimates for Spain. The first, made with another model, stays at
[labs.mosquitoalert.com/MosquitoAlertES](https://labs.mosquitoalert.com/MosquitoAlertES/).

The estimates come from a model of the reports of Mosquito Alert's participants across Spain since 2018 (the
mainland, the Balearic and Canary Islands, Ceuta and Melilla), built as the Mosquito Alert model of the article *Nowcasting,
Hindcasting, and Forecasting Urban Vector Mosquitoes for Public Health Decision-Making* (Palmer et al., [preprint](https://doi.org/10.64898/2026.12.19.775505)) and
of the [Catalonia mosquito nowcast](https://labs.mosquitoalert.com/catalonia-nowcast/), with the weather in it: the
land cover of each place, its municipality, its province in each year, the week of the year, and the weather of
AEMET's stations. The site's pages say what it is.

## Licence

The site's own code is under the GNU General Public License v3.0 (`LICENSE`); the data, in
[Mosquito-Alert/spain-nowcast-data](https://github.com/Mosquito-Alert/spain-nowcast-data), are under the
[Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/) licence. The
libraries in `assets/vendor/` keep their own licences (the files beside them): d3 and Observable Plot (ISC), Leaflet
(BSD 2-Clause).

## How to cite

Mosquito Alert. Spain mosquito nowcast (preview). [labs.mosquitoalert.com/spain-nowcast](https://labs.mosquitoalert.com/spain-nowcast/).
The model follows the Mosquito Alert model of Palmer JRB, Eritja R, Sanpera-Calbet I, Montalvo T, Encarnação J,
Michaelakis A, Molina I, Bartumeus F. Nowcasting, Hindcasting, and Forecasting Urban Vector Mosquitoes for Public
Health Decision-Making. Preprint, bioRxiv: [doi:10.64898/2026.12.19.775505](https://doi.org/10.64898/2026.12.19.775505).

## Funding

This project has received funding from the European Research Council (ERC) under the European Union’s Horizon 2020
research and innovation programme (Grant agreement No. 853271), and from the European Union's Horizon Europe
programme (E4Warning, 101086640). The content of this website represents the views of the author only and is his
sole responsibility. The European Commission does not accept any responsibility for the use that may be made of the
information it contains.
