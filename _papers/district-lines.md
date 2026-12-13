---
title: "How district lines change an election"
date: 2026-12-13
summary: "Give one party 52% of the vote. Can it win four seats on one map and just one on another?"
kind: Interactive
topic: Representation
demo: true
---

Imagine a town with 25 residents. Everyone votes. Each of five districts sends one representative to the town council, and three votes are enough to win a district. Party A has 13 supporters. Party B has 12.

Before changing anyone’s vote, try to predict the winner. What else do you need to know?

## Draw the same town two ways

Start with **Rows**. Party A wins four districts by a single vote each. Now choose **Columns**. Count how many of Party A’s voters live in the first district.

<div data-figure="districts"></div>

## Where the majority went

In the first column all five residents support Party A. That unanimous win still sends just one person to the council. The other eight supporters split evenly across the four remaining districts. Each has two votes for A and three for B.

With rows, the same 13 supporters divide into groups of 3, 3, 3, 3 and 1. Four groups reach the threshold. The change in seat share, from 20% to 80%, comes entirely from which neighbors vote together.

## Try to reverse the result

Choose **Blocks**. Party A holds three seats. Find a district it wins by one vote and switch a single voter. Then reset the map and switch a voter in the district where A has four votes. Why does the second change leave the seat count alone?

The grid isolates one mechanism. Its districts have equal populations and connected cells, but it leaves out turnout differences, geography and community boundaries. The result shows why a vote total alone cannot tell you who controls the council. It cannot establish why someone drew a real map.

## Model notes

The grid uses a fixed, hypothetical electorate. The CSV records the current votes and district assignments so you can reproduce the tally in a spreadsheet. Group the rows by district, count A votes, and count the districts where that total reaches three.
