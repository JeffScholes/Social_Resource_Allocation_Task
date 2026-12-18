# Feedback sound-cue library

These WAV files are the selected natural-recording feedback cues. Every public
service feedback screen uses the same crowd recording for a given outcome;
private resident feedback uses a voice matched to the resident.

| File | Use | Duration |
| --- | --- | ---: |
| `crowd-positive.wav` | Positive crowd response for any public service | 7.5 s, including a 4 s fade-out |
| `crowd-negative.wav` | Negative crowd response for any public service | 7.5 s, including a 4 s fade-out |
| `morgan-positive.wav` | Morgan Patel's positive response | 1.16 s |
| `morgan-negative.wav` | Morgan Patel's negative response | 1.58 s |
| `rowan-positive.wav` | Rowan Clarke's positive response | 0.64 s |
| `rowan-negative.wav` | Rowan Clarke's negative response | 0.60 s |

Each feedback screen attempts to play its cue when it appears. The crowd cues
start fading after 3.5 seconds and reach silence after 7.5 seconds. Selecting
Continue while a feedback cue is playing fades it out over 250 ms before the next
screen appears.
