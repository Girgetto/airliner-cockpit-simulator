/* Small helpers and constants used everywhere */
"use strict";
const $ = (id) => document.getElementById(id),
  clamp = (x, l, h) => Math.max(l, Math.min(h, x)),
  rad = Math.PI / 180;
const fuel = ["f1", "f2", "c1", "c2", "f3", "f4"],
  irs = ["ir1", "ir2", "ir3"],
  CS = "Student 123";
