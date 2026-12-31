# Local verification

Production build and TypeScript checks passed in the isolated CanEndsStudio folder. The review environment was Windows, Node 24 and installed Chrome with the Intel UHD D3D11 renderer.

| Check | Observed result |
| --- | --- |
| Source verification | 1,584 data cells matched, in source order, from 87 tables across 61 entries |
| Catalogue | All 94 model routes at 320 × 568 returned matching table content, local photos, matching source links and inquiry context. Zero page or table overflows detected |
| Family navigation | All 11 family pages linked the expected model subsets |
| Site | 17 representative routes at 1400 × 860, 768 × 1024, 390 × 844 and 320 × 568 passed with no page errors or horizontal overflow |
| Scroll | Wheel, Page Down, chapter navigation, keyboard dismissal, rapid scroll, reverse and reduced motion passed. Compared settled PNG product crops after reversing and after fast jumps. Mean absolute 8-bit channel differences under 0.000002 in the final run |
| Touch simulation | Chrome mobile emulation at 390 × 844 with 2× device scale advanced the scene on an upward swipe and returned to zero on the reverse swipe. Navigation worked by tapping |
| Frame sampling | Rendered 361 evenly spaced cues each at 800 × 450 and 320 × 568 and probed alpha coverage. Lowest foreground coverage was 5.86% and 4.77% respectively. Reviewed intermediate screenshots in both orientations |
| Callback timing | In one headless 8.5 s accelerated desktop sweep at 1366 × 768 the 95th percentile animation callback interval was 14 ms overall, 21 ms during selective focus. The longest observed interval was 69 ms. See qa/timing.json |
| Contact paths | Verified destination links and product context. No forms were submitted. Google Forms returned 401 to the unauthenticated vacancy check |
| Local preview | HTTP 200 for the root and the model 200 deep link on loopback port 4173 |

No physical phone, Safari or Firefox was tested. Callback timing is specific to this run. Performance on mobile GPUs, visual fidelity against physical samples, current certificate validity and acceptance of any form submission remain outside these checks. The browser tests do not certify hardware accuracy or accessibility compliance.

