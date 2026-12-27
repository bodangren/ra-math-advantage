# Unit 3 Class-Period Plan

This is the source-backed class-period plan for AP Precalculus Unit 3: Trigonometric and Polar Functions.

## Planning Source Hierarchy

1. CED topic and competency identity from `source/college-board/ced-topic-index.json`.
2. CED clarification/guidance errata from `source/college-board/clarification-guidance.md`.
3. Passwater local instructional evidence from `source/passwater/unit-3.md`.

## Pacing Rationale

Unit 3 has 15 CED topics (3.1–3.15). The Passwater source shows wide variation in content depth: topic 3.1 has 9 worksheets (A–G), topic 3.6 has ~12 notes pages, topic 3.10 has 4 worksheets. One CED topic per day is insufficient. Pacing is driven by Passwater notes page counts, worksheet counts, and the FRQ 3/4 alignment windows.

| Topic Cluster | Passwater Evidence | Instruction Days |
|---|---|---|
| 3.1 Periodic Phenomena | 3 notes pages + 9 worksheets (A–G, all FRQ 3 model) | 3 |
| 3.2 Sine, Cosine, Tangent | ~10 notes pages (Parts I–III), 2 worksheets | 3 |
| 3.3 Sine/Cosine Function Values | ~8 notes pages, 3 worksheets | 2 |
| 3.4–3.5 Graphs & Sinusoidal | ~6 notes pages, 2 worksheets | 3 |
| 3.6 Sinusoidal Transformations | ~12 notes pages, 3 worksheets | 3 |
| 3.7 Sinusoidal Context/Data | ~8 notes pages, 2 worksheets | 2 |
| 3.8 Tangent Function | ~8 notes pages, 2 worksheets | 2 |
| 3.9 Inverse Trig | ~2 notes pages, 1 worksheet | 1 |
| 3.10 Trig Equations/Inequalities | ~8 notes pages, 4 worksheets | 3 |
| 3.11 Sec, Csc, Cot | ~4 notes pages, 2 worksheets | 2 |
| 3.12 Equivalent Representations | ~7 notes pages, 2 worksheets | 2 |
| 3.13 Polar Coordinates | ~6 notes pages, 1 worksheet | 2 |
| 3.14 Polar Function Graphs | ~9 notes pages, 2 worksheets | 3 |
| 3.15 Rates of Change Polar | ~2 notes pages, 1 worksheet | 1 |
| **Topic instruction subtotal** | | **32** |
| FRQ 3 practice (periodic modeling) | Worksheets B–G from 3.1, context problems | 2 |
| FRQ 4 practice (symbolic trig) | Identity/equation synthesis across 3.8–3.12 | 2 |
| Review before mid-unit assessments | Mixed topic review | 2 |
| Polar synthesis and practice | Topics 3.13–3.15 | 2 |
| Cumulative practice | Mixed AP-style practice | 1 |
| **Instruction total** | | **41** |

## Budget

| Day Type | Count |
|----------|------:|
| `instruction` | 41 |
| `quiz` | 1 |
| `test` | 4 |
| `ap_task_model` | 1 |
| **Total** | **47** |

## Assessment Windows

| Assessment | Scope | Period |
|---|---|---|
| Quiz 1 | Topics 3.1–3.3 (periodic phenomena and trigonometric values) | 12 |
| Test 1 | Topics 3.4–3.7 (graphs, sinusoidal functions and models) | 22 |
| Test 2 | Topics 3.8–3.10 (tangent, inverse functions, equations and inequalities) | 30 |
| Test 3 | Topics 3.8–3.12 (include reciprocal functions and identities) | 36 |
| AP task model | Topics 3.1–3.12 (periodic models and symbolic reasoning) | 46 |
| Final Unit 3 Test | Topics 3.1–3.15 (full unit synthesis) | 47 |

## Period-by-Period Plan

The source column identifies the background material. Use the daily phases in `implementation/class-period-packages/unit-3.json` for the tasks and their data.

| Period | Day Type | CED Topic | Passwater Source | Competency Target | Instructional Evidence | Independent Practice Shape | Notes |
|--------|----------|-----------|------------------|-------------------|------------------------|----------------------------|-------|
| 1 | `instruction` | 3.1 Periodic Phenomena | `source/passwater/unit-3.md` notes pp. 1–2, Worksheet A | 3.1.A / 3.1.A.* | Periodic definition, period from graph, extend periodic graph (Ex. 1–2) | Sketch a complete cycle from the line segments. Evaluate q(25), q(−5) and q(33). | Core periodic concept |
| 2 | `instruction` | 3.1 Periodic Phenomena | `source/passwater/unit-3.md` notes pp. 2–4, Worksheets A (cont.) | 3.1.A / 3.1.A.* | Evaluating from table (Ex. 3–4), composition f(f(10)), general form f(kP + x) | Use the given values of g with period 10. Evaluate a composition and extend the graph. | Periodic evaluation fluency |
| 3 | `instruction` | 3.1 Periodic Phenomena | `source/passwater/unit-3.md` notes pp. 5–6, Worksheets B–G | 3.1.B / 3.1.B.* | FRQ 3 task model: clock context, 5 labeled points, rate-of-change description | For 3.1.A, sketch two turns of the Ferris wheel. Describe when height increases and when the rate of change increases. | FRQ 3 model introduction |
| 4 | `instruction` | 3.2 Sine, Cosine, Tangent | `source/passwater/unit-3.md` notes Part I, Worksheet A | 3.2.A / 3.2.A.* | Use coordinates on a circle centered at the origin. For r > 0, sine is y/r and cosine is x/r. Tangent is y/x for x ≠ 0. | Reflect P(6, 8) across each axis and through the origin. Find the three requested ratios. | Definitions and SOH-CAH-TOA |
| 5 | `instruction` | 3.2 Sine, Cosine, Tangent | `source/passwater/unit-3.md` notes Part II, Worksheet A (cont.) | 3.2.A / 3.2.A.* | Radian measure, standard angles (π/6, π/4, π/3, π/2), reflection pattern (Ex. 2–4) | Find three ratios on a ray in quadrant II. Convert a clockwise rotation to radians. | Radians and standard angles |
| 6 | `instruction` | 3.2 Sine, Cosine, Tangent | `source/passwater/unit-3.md` notes Part III, Worksheet B | 3.2.A / 3.2.A.* | Tangent = sin/cos, tan at standard angles, sketching angles in standard position | Worksheet B: tan evaluation, angle sketching, terminal ray on line y = mx | Tangent and angle sketching |
| 7 | `instruction` | 3.3 Sine and Cosine Function Values | `source/passwater/unit-3.md` notes, Worksheets A–B | 3.3.A / 3.3.A.* | Halve a unit equilateral triangle and use an isosceles right triangle to derive special values. | Worksheet A–B: exact values at special angles, reference angle method | Special angle derivation |
| 8 | `instruction` | 3.3 Sine and Cosine Function Values | `source/passwater/unit-3.md` notes, Worksheet C | 3.3.A / 3.3.A.* | Reference angle method for any quadrant, A-S-T-C sign rule, Pythagorean identity (Ex. 4) | Use the sign in quadrant III to find cosine. Locate the point at π/3 on a circle of radius 9. | Quadrant signs and Pythagorean identity |
| 9 | `instruction` | 3.4 Sine and Cosine Function Graphs | `source/passwater/unit-3.md`, lesson 3-4 | 3.4.A / 3.4.A.* | Construct both sine and cosine graphs from the unit circle | Plot the two coordinates against the angle. Check each curve between the axes. | Parent sinusoidal graphs |
| 10 | `instruction` | 3.5 Sinusoidal Functions | `source/passwater/unit-3.md`, lesson 3-4 | 3.5.A / 3.5.A.* | Use the sign and change in slope to describe rising, falling and concavity. Check cos θ = sin(θ + π/2). | Independent practice: describe behavior on sub-intervals (0, π/2), (π/2, π), etc. | Interval behavior and concavity |
| 11 | `instruction` | 3.5 Sinusoidal Functions | `source/passwater/unit-3.md`, lesson 3-5 | 3.5.A / 3.5.A.* | Find period and frequency from adjacent extrema. Distinguish periodic and sinusoidal graphs. | Use adjacent extrema for midline, amplitude, period and frequency. Relate a changing slope to the midline. | Sinusoidal characteristics |
| 12 | `quiz` | 3.1–3.3 | `source/passwater/unit-3.md` | 3.1.A, 3.1.B, 3.2.A, 3.3.A | Check graph extension, period and output changes from a description, ratios and reference angles. | Mixed AP-style items on Topics 3.1–3.3 | Mid-unit quiz |
| 13 | `instruction` | 3.1–3.5 Mixed | `source/passwater/unit-3.md` | 3.1.A–3.5.A | Cumulative review with new practice: periodic evaluation, unit circle fluency, sinusoidal parameter identification from graphs | Use periodicity, reference angles and concavity. Find sinusoidal features from adjacent extrema. | Cumulative review day with fresh practice |
| 14 | `instruction` | 3.6 Sinusoidal Transformations | `source/passwater/unit-3.md` notes, lesson 3-6 | 3.6.A / 3.6.A.* | General form h(t) = a sin(bt + c) + d: parameter table, extracting a, d from max/min, b from period (Ex. 1) | Sketch a cycle from adjacent extrema. Write a sine equation and explain the horizontal shift. | General sinusoidal form |
| 15 | `instruction` | 3.6 Sinusoidal Transformations | `source/passwater/unit-3.md` notes, lesson 3-6 | 3.6.A / 3.6.A.* | Writing equation from five labeled points F, G, J, K, P (Ex. 2), choosing sine vs cosine based on starting position | Worksheet B: five-point equation writing, choosing sin vs cos | Five-point equation writing |
| 16 | `instruction` | 3.6 Sinusoidal Transformations | `source/passwater/unit-3.md` notes, lesson 3-6 | 3.6.A / 3.6.A.* | Factor the argument. Divide horizontal coordinates by b and shift by −c/b. Scale outputs and shift vertically. | Worksheet C: graphing transformed sinusoidal functions from parent y = sin(x) | Graphing transformations |
| 17 | `instruction` | 3.7 Sinusoidal Context/Data Modeling | `source/passwater/unit-3.md` notes, lesson 3-7 | 3.7.A / 3.7.A.* | Build a height model from radius, bottom clearance, starting position and rotation time. | Write and check a height model for a pencil sharpener handle. | Verbal context modeling |
| 18 | `instruction` | 3.7 Sinusoidal Context/Data Modeling | `source/passwater/unit-3.md` notes, lesson 3-7 | 3.7.A / 3.7.A.* | Use a 12-month fit for nighttime hours. Check the residual. Predict temperatures and the month of a midline crossing. | Find daylight extrema. Interpret a candidate cosine model and compare a prediction with data. | Data modeling and interpretation |
| 19 | `instruction` | 3.1–3.7 FRQ 3 | `source/passwater/unit-3.md` Worksheets B–G | 3.1.A–3.7.A | Use a carousel and two propellers to model uniform rotation. Specify the initial positions. | Model a Ferris wheel. Label five points and relate concavity to the change in slope. | FRQ 3 modeling practice |
| 20 | `instruction` | 3.1–3.7 FRQ 3 | `source/passwater/unit-3.md` Worksheets B–G | 3.1.A–3.7.A | FRQ 3 practice: additional contexts. Prize wheel (C), Box O' Fun (G). Connect to sinusoidal equation writing. | Model a crank on a table. Give coordinates at quarter cycles and explain the slope on the first quarter. | More FRQ 3 practice |
| 21 | `instruction` | 3.4–3.7 Mixed | `source/passwater/unit-3.md` | 3.4.A–3.7.A | Synthesis day: write sinusoidal equation from verbal context AND graph, interpret parameters in context, connect transformations to data models | AP-style synthesis: graph-to-context, context-to-equation, parameter interpretation across 3.4–3.7 | Synthesis day before Test 1 |
| 22 | `test` | 3.4–3.7 | `source/passwater/unit-3.md` | 3.4.A–3.7.A | Test on graphs, sinusoidal functions, transformations, and context/data modeling. | AP-style test: multiple choice and free response on Topics 3.4–3.7 | Test 1 |
| 23 | `instruction` | 3.8 The Tangent Function | `source/passwater/unit-3.md` notes, lesson 3-8 | 3.8.A / 3.8.A.* | Use the unit circle to plot tangent as the slope of a ray. Explain when the slope is undefined. | Draw one tangent branch from a slope table. For 3.8.B, explain the signs, period and vertical asymptotes. | Tangent definition and graph |
| 24 | `instruction` | 3.8 The Tangent Function | `source/passwater/unit-3.md` notes, lesson 3-8 | 3.8.C / 3.8.C.* | Use a nonzero horizontal coefficient b. The period of transformed tangent is π divided by the absolute value of b. | Describe the stretches and shifts. Find the period and both adjacent asymptotes. Write a tangent equation from consecutive asymptotes and a point. | Transformed tangent |
| 25 | `instruction` | 3.9 Inverse Trigonometric Functions | `source/passwater/unit-3.md` notes, lesson 3-9 | 3.9.A / 3.9.A.* | Restrict sine, cosine, and tangent. Exchange coordinates across y = x. Derive each inverse rule and graph. | Draw three graph pairs. Mark corresponding points, ranges, endpoints, and asymptotes. Justify a unit-circle point and a composition. | Teacher reviews each drawing. |
| 26 | `instruction` | 3.10 Trig Equations and Inequalities | `source/passwater/unit-3.md` notes, lesson 3-10 | 3.10.A / 3.10.A.* | Solving basic trig equations: isolate function, unit circle, find solutions on [0, 2π) (Ex. 1) | Worksheet A: 2sin(x) = √2, cos(x) = 1/2, tan(x) = −1 | Basic equation solving |
| 27 | `instruction` | 3.10 Trig Equations and Inequalities | `source/passwater/unit-3.md` notes, lesson 3-10 | 3.10.A / 3.10.A.* | Solve for the full argument before dividing. Extend the solutions by the correct period. | Worksheet B–C: general solution writing, sin(2x) = √3/2 | General solutions |
| 28 | `instruction` | 3.10 Trig Equations and Inequalities | `source/passwater/unit-3.md` notes, lesson 3-10 | 3.10.A / 3.10.A.* | Factor trigonometric equations and inequalities. Use all zeros as boundaries and test each interval. | Use a sign chart for (2 cos θ − 1)(sin θ + 1) < 0. Solve a quadratic in cosine. | Quadratic and inequality solving |
| 29 | `instruction` | 3.8–3.10 FRQ 4 | `source/passwater/unit-3.md` | 3.8.A–3.10.A | FRQ 4 practice: symbolic manipulations with tangent, inverse trig, and equation solving. | Mixed FRQ 4-style problems: solve, evaluate, rewrite | FRQ 4 symbolic practice |
| 30 | `test` | 3.8–3.10 | `source/passwater/unit-3.md` | 3.8.B, 3.9.A, 3.10.A | Test on tangent function, inverse trig, and trig equations/inequalities. | Find the period and asymptotes. Sketch a restricted inverse. Solve a trigonometric equation. | Test 2 |
| 31 | `instruction` | 3.11 Sec, Csc, Cot | `source/passwater/unit-3.md` notes, lesson 3-11 | 3.11.A / 3.11.A.* | Reciprocal definitions: sec = 1/cos, csc = 1/sin, cot = cos/sin. Asymptote locations and ranges (Ex. 1–2) | Worksheet A: graphing sec(x) and csc(x), finding asymptotes, range of 3 csc(θ/2) | Reciprocal function definitions |
| 32 | `instruction` | 3.11 Sec, Csc, Cot | `source/passwater/unit-3.md` notes, lesson 3-11 | 3.11.A / 3.11.A.* | Convert reciprocal equations to sine or cosine. Check both angle families and the original domain. | Worksheet B: solving sec/csc/cot equations, intersection of 2sec(x) − 5 = −1 | Solving reciprocal equations |
| 33 | `instruction` | 3.12 Equivalent Representations | `source/passwater/unit-3.md` notes, lesson 3-12 | 3.12.A / 3.12.A.* | Divide the Pythagorean identity only by nonzero values. Keep original domain restrictions. | Simplify cot²θ − csc²θ, a sum of squares and a quotient in tangent. Give the original domains. | Pythagorean identities |
| 34 | `instruction` | 3.12 Equivalent Representations | `source/passwater/unit-3.md` notes, lesson 3-12 | 3.12.B / 3.12.B.* | Apply sine and cosine sum identities. Use double angles to rewrite an equation. | Combine each pair of products. For 3.12.C, rewrite cos(2x) = cos x. Solve and check the original equation. | Double angle and sum/difference |
| 35 | `instruction` | 3.8–3.12 FRQ 4 | `source/passwater/unit-3.md` | 3.8.A–3.12.C | FRQ 4 synthesis: identity verification, equation solving, expression rewriting across reciprocal/trig topics. | Verify identities and state the original domains. For 3.12.C, solve a reciprocal equation and check all candidates. | FRQ 4 synthesis practice |
| 36 | `test` | 3.8–3.12 | `source/passwater/unit-3.md` | 3.8.A–3.12.C | Test on tangent, inverse trig, equations, reciprocal functions, and identities. | Write a tangent model and evaluate a composition. Solve an inequality and a reciprocal equation. Rewrite a double angle on its domain. | Test 3 |
| 37 | `instruction` | 3.13 Polar Coordinates | `source/passwater/unit-3.md` notes, lesson 3-13 | 3.13.A / 3.13.A.* | Distinguish signed radius from distance. Use x = r cos θ and y = r sin θ. Use y/x only for x ≠ 0. | Plot and convert positive and negative radii. Convert rectangular points in quadrants II and IV. | Coordinate conversion |
| 38 | `instruction` | 3.13 Polar Coordinates | `source/passwater/unit-3.md` notes, lesson 3-13 | 3.13.A / 3.13.A.* | Multiple representations: (r, θ) = (r, θ + 2nπ) = (−r, θ + π). Complex number polar form (Ex. 3–4) | Give equivalent forms of a polar point and convert complex numbers both ways. | Multiple representations and complex form |
| 39 | `instruction` | 3.14 Polar Function Graphs | `source/passwater/unit-3.md` notes, lesson 3-14 | 3.14.A / 3.14.A.* | Count rose petals for positive integer n and nonzero a. Use signed radii to locate tips. | Sketch sine and cosine roses. Find the petal counts, lengths and tip directions. | Rose curves |
| 40 | `instruction` | 3.14 Polar Function Graphs | `source/passwater/unit-3.md` notes, lesson 3-14 | 3.14.A / 3.14.A.* | Use the ratio of coefficient magnitudes to distinguish an inner loop, a cardioid, a dimple and a convex curve. | Classify polar graphs. Sketch a cardioid and label the points at quarter turns. | Limaçons and other curves |
| 41 | `instruction` | 3.14 Polar Function Graphs | `source/passwater/unit-3.md` notes, lesson 3-14 | 3.14.A / 3.14.A.* | Domain restriction on polar graphs, matching equations to restricted graphs, symmetry (Ex. 4) | Trace a half-petal and an inner loop on restricted intervals. Locate the zeros and endpoints. | Domain restriction and matching |
| 42 | `instruction` | 3.15 Rates of Change Polar | `source/passwater/unit-3.md` notes, lesson 3-15 | 3.15.A / 3.15.A.* | Signed radius, distance behavior when r < 0, average rate of change = (f(b)−f(a))/(b−a), estimation (Ex. 1–4) | Worksheet A: distance behavior table, average rate of change, estimating f(π/4) from f(π/6) and f(π/3) | Polar rate of change |
| 43 | `instruction` | 3.13–3.15 Mixed | `source/passwater/unit-3.md` | 3.13.A–3.15.A | Convert coordinates and interpret polar graphs. Compare the average rates of change of signed radius and distance. | AP-style polar synthesis: conversion, graph matching, rate of change estimation | Polar synthesis before final test |
| 44 | `instruction` | 3.13–3.15 | `source/passwater/unit-3.md` | 3.13.A–3.15.A | Cumulative practice: polar conversion, graph matching, rate of change estimation. | Mixed AP-style practice on polar topics | Cumulative polar practice |
| 45 | `instruction` | 3.1–3.15 Mixed | `source/passwater/unit-3.md` | Unit 3 | Combine periodic modeling and symbolic reasoning with polar equations and graphs. | Write a sinusoidal model. Solve a tangent equation. Classify a polar curve and find an average rate. | Full unit synthesis day |
| 46 | `ap_task_model` | 3.1–3.12 | `source/passwater/unit-3.md` | Unit 3 | FRQ task-model transfer: periodic modeling (FRQ 3) and symbolic manipulation (FRQ 4) practice. | Mixed FRQ practice with written reasoning | AP task model day |
| 47 | `test` | 3.1–3.15 | `source/passwater/unit-3.md` | Unit 3 | Final Unit 3 test: all topics from periodic phenomena through polar functions. | AP-style comprehensive test on all Unit 3 topics | Final Unit 3 test |
