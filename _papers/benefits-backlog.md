---
title: "What would it take to clear a benefits backlog?"
date: 2026-12-13
summary: "Change weekly caseloads and staffing capacity to see when a benefits office catches up."
kind: Interactive
topic: Public policy
demo: true
---

A hypothetical benefits office has 1,200 applications waiting on Monday morning. It expects 900 more by Friday. The staff can finish 800 in a week. A new tool promises to save enough time to finish another 100.

Will anyone be left waiting three months from now?

## A twelve-week experiment

First, raise weekly capacity to **900**. Then try **1,000**. Watch the end of the line as you move the slider.

<div data-figure="backlog"></div>

## Keeping up and catching up

At 900 completed reviews per week, the office keeps up with incoming mail. The number of pending cases stays at 1,200. People can move through the queue even while its length stays the same.

At 1,000 reviews a week, staff finish 100 more cases than they receive. Divide 1,200 pending cases by that weekly reduction and the time to clear the queue is 12 weeks. At 1,100, it takes six.

## A question for an agency

Suppose the office gets faster by using an automated document check. What happens if a missing signature triggers a second review? A useful pilot would count cases that come back, track how long each applicant waits and check whether the final decisions were correct.

The model holds weekly arrivals and capacity constant. It treats each review as one completed case and carries unfinished cases forward. It cannot tell us whether a particular tool saves time, how long one household waits, or how many decisions are later reversed.

## Model notes

At the end of each week, add new applications to the previous total and subtract the number the office can complete. Stop at zero if capacity exceeds the available work. The CSV contains a row for each step in this hypothetical exercise.
