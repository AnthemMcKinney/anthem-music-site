// Engraved SMuFL rest outlines from Bravura (Steinberg Media Technologies GmbH,
// SIL Open Font License 1.1). See Bravura-LICENSE.txt. Outline data converted
// from VexFlow's Bravura glyph data (MIT; https://github.com/0xfe/vexflow).
// Explicit SVG paths do not depend on browser font rendering or text baselines.
const outlines={"quarter":{"path":"M 112 -55 C 135 -84 156 -111 174 -141 C 177 -147 183 -158 183 -161 C 183 -163 183 -166 181 -167 C 179 -173 173 -174 166 -174 C 160 -174 148 -171 143 -170 C 141 -170 138 -170 137 -170 L 125 -166 C 50 -166 1 -233 1 -304 C 1 -376 63 -446 168 -527 C 180 -536 194 -540 206 -540 C 216 -540 226 -537 228 -531 C 229 -527 230 -524 230 -521 C 230 -508 219 -497 207 -487 C 189 -487 173 -448 170 -435 C 166 -423 164 -410 164 -397 C 164 -338 194 -292 255 -292 C 297 -292 344 -308 369 -317 L 370 -318 C 376 -320 379 -320 382 -320 C 386 -320 389 -318 389 -314 C 389 -297 351 -249 336 -232 C 281 -166 236 -112 236 -32 C 236 -30 236 -29 236 -27 L 238 -17 C 238 -16 238 -14 238 -13 C 243 71 295 140 333 199 C 337 206 338 213 338 220 C 338 235 333 248 333 248 C 333 248 120 501 95 526 C 88 533 78 537 69 537 C 55 537 40 527 40 507 C 40 500 42 492 46 484 C 52 468 134 395 134 291 C 134 238 112 176 48 108 C 33 94 27 78 27 66 C 27 46 42 32 42 32 Z","center":195},"eighth":{"path":"M 193 154 C 193 207 150 251 96 251 C 43 251 0 207 0 154 C 0 124 17 98 39 81 C 62 65 89 56 117 56 C 137 56 157 60 173 66 C 193 72 206 78 225 88 C 228 89 230 89 232 89 C 238 89 239 84 239 76 C 239 72 239 66 238 60 C 233 39 130 -248 104 -343 C 104 -360 137 -361 145 -361 C 161 -361 181 -359 196 -347 C 200 -344 341 161 341 161 C 347 187 354 210 356 217 C 356 232 341 239 338 240 C 336 240 331 240 323 235 C 312 226 240 140 193 140 Z","center":178},"sixteenth":{"path":"M 300 160 C 300 215 256 258 202 258 C 148 258 104 215 104 160 C 104 101 164 62 219 62 C 258 62 298 75 331 94 C 336 95 338 96 341 96 C 346 96 348 94 348 86 C 348 63 275 -151 265 -173 C 253 -200 215 -217 194 -217 C 196 -212 196 -207 196 -203 C 196 -148 151 -105 98 -105 C 43 -105 0 -148 0 -203 C 0 -262 60 -301 115 -301 C 153 -301 190 -288 223 -271 C 226 -271 229 -274 229 -279 L 228 -281 C 228 -282 228 -282 228 -282 L 91 -690 C 91 -690 91 -691 91 -691 L 89 -693 C 89 -706 102 -720 134 -720 C 176 -720 183 -703 189 -687 L 356 -138 C 393 -16 420 81 420 81 C 420 81 456 207 459 226 C 459 229 461 230 461 232 C 461 240 449 246 446 248 C 439 248 435 245 431 242 C 420 233 348 147 300 145 Z","center":231}};
export function engravedRest(kind,x,y,ink='#172940'){
 const g=outlines[kind]||outlines.eighth;
 // 8px staff spaces. Make rests slightly larger and heavier for compact cards.
 return '<path class="engraved-rest" data-rest-kind="'+kind+'" d="'+g.path+'" transform="translate('+x+' '+y+') scale(.0275 -.0275) translate('+(-g.center)+' 0)" fill="'+ink+'" stroke="'+ink+'" stroke-width="13" stroke-linejoin="round"/>';
}

/* Vex Flow - A JavaScript library for rendering music notation.
Copyright (c) 2010 Mohit Muthanna Cheppudira

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
 */
