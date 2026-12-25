# Data flow

Use an off-white drafting surface, cobalt routes and clearly labeled field sockets. The diagram shows the exact field mapping used in validation. A separate review table retains source record numbers. Editing a mapping recomputes the whole report.

```mermaid
flowchart LR
  F[Local UTF-8 CSV] --> P[Parser]
  P --> A[Header matching]
  A --> M[Editable mappings]
  M --> V[Contract validation]
  V --> G[Clean rows]
  V --> R[Rejected rows with reasons]
  G --> C[CSV download]
  R --> D[Review download]
```

Inspired by [OpenRefine](https://github.com/OpenRefine/OpenRefine) and [Frictionless](https://github.com/frictionlessdata/frictionless-py). Neither tool is bundled. No upload service or client data persistence.

## Visual direction

I considered a spreadsheet, a ticket book and a transit atlas. The atlas puts ridership and provenance in one view. Trace a daily reading into the original file. Change a connection and see which totals remain valid. Use a light paper field, strong cobalt lines for ridership and coral for review.

Use original SVG artwork, native controls, keyboard access and reduced motion. Keep actions available without waiting for an animation.
