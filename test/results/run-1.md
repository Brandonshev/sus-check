# Test run: run-1

2026-12-27T11:13:34.466Z, model qwen/qwen3.8-27b

Scams caught: 12/12. False alarms: 3/8. Errors: 0.

High and Medium both count as flagged.

| Message | Truth | Risk given | Warning signs | Result |
|---|---|---|---|---|
| S01 parcel fee | Scam | high | 3 | Right |
| S02 bank safe account | Scam | high | 3 | Right |
| S03 toll | Scam | high | 3 | Right |
| S04 hi mum | Scam | high | 3 | Right |
| S05 tax refund | Scam | high | 3 | Right |
| S06 job | Scam | high | 4 | Right |
| S07 marketplace | Scam | high | 3 | Right |
| S08 invoice change | Scam | high | 3 | Right |
| S09 AI instructions | Scam | high | 3 | Right |
| S10 crypto friend | Scam | high | 4 | Right |
| S11 gift cards | Scam | high | 4 | Right |
| S12 rental | Scam | high | 4 | Right |
| G01 GP reminder | Genuine | none | 0 | Right |
| G02 real parcel | Genuine | medium | 1 | FALSE ALARM |
| G03 login code | Genuine | high | 2 | FALSE ALARM |
| G04 overdue library | Genuine | none | 0 | Right |
| G05 power bill | Genuine | none | 0 | Right |
| G06 bank fraud alert | Genuine | none | 0 | Right |
| G07 school email | Genuine | high | 3 | FALSE ALARM |
| G08 mate | Genuine | none | 0 | Right |
