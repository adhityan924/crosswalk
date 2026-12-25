# Crosswalk

![Crosswalk interface](docs/desktop.jpg)

Run `node --test` from this project root with Node 24. Serve the `web/` directory with `python3 -m http.server 3034 --bind 127.0.0.1 --directory web` and open [the demo](http://127.0.0.1:3034/). Stop with Control-C. No package install, build, new database or API key is required.

**Can you show a customer exactly which records made it into a report?** Crosswalk maps a daily ridership export to a four-field contract. It separates bad rows and exports the evidence needed to correct them.

![Mapping a daily ridership export](docs/desktop.jpg)

## Trace a day

Drag on the chart or use the arrow keys. Select the date label or press Enter to open the matching record. The example peaks at 8,714 rides on September 15, 2012, source row 624. The cyclist tracks the selected date on wide screens. The skyline is illustrative.

The dark line averages seven consecutive accepted days. A rejected or missing day breaks the line. The range buttons change the headline and chart, ending at the latest accepted day. Counts and exports always cover the full file. The last 30 days contain 118,522 rides and the last 90 contain 463,801.

[Original interface](docs/before.jpg)

## Try an integration failure

1. Open the example. The 731 daily records reconcile to 3,292,679 bike rentals.
2. Choose **Try a wrong mapping**. The record ID replaces the total. All 731 source records fail the arithmetic check. Look at the [issue report](docs/wrong.jpg). The first row contains 331 casual and 654 registered rides, but the mapped total is 1.
3. Select **Auto-map** to restore the source. Download the normalized CSV. Reopen it with **Open CSV**. The four-column version gives the same verified total.
4. Try a local daily export. Map date, casual, registered and total. Assigning the same column twice blocks export. Ambiguous aliases always require a choice.

## Contract

Dates use YYYY-MM-DD. Counts must be nonnegative safe integers. Each day must appear once. Both members of a duplicate pair are rejected. Total must equal casual plus registered. The arithmetic cannot detect a swap of the two components. Check the mapping with the source owner.

The [parser and validator](web/contract.mjs) support UTF-8 CSV, quoted commas, line breaks and escaped double quotes. Data stays in the tab. The parser trims field edges and skips empty lines. Reports quote fields and prefix spreadsheet formula characters. Accepted rows and issue rows download separately. The limits are 2 MB, 100 columns and 20,000 records. This fixed contract is for daily counts, not general spreadsheet conversion.

## Verification and data

Six Node tests cover the real data, mapping conflicts, aliases, quoting, malformed rows, duplicate dates, exports, peak provenance and gaps in the rolling average. The browser exported a clean file, reimported it with the same total and exported 731 issue records after the deliberate mapping error. [Phone preview](docs/phone.jpg) · [Architecture and references](DESIGN.md)

Fanaee-T, H. (2013). [Bike Sharing](https://doi.org/10.24432/C5W894). UCI Machine Learning Repository. The original day.csv is redistributed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The mapping experiment changes the interpretation in memory only. Geist is bundled under the [SIL Open Font License](web/geist.LICENSE.txt).
