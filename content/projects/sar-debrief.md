---
title: SAR Debrief
shortDescription: Collects every search-and-rescue volunteer's account of a mission in the same format, so one clear debrief can be built from them.
problem: After a search, every volunteer saw a different part of it, and details that don't match tend to get smoothed over.
solution: One structured questionnaire for everyone, and a planned AI step that merges the accounts and flags where they disagree.
role: Concept, design and development
status: experiment
statusNote: In development
projectType: experiment
categories: [AI & Automation, Software]
technologies: [Node.js, Express, SQLite, JavaScript]
featured: true
order: 6
coverImage: accounts-to-debrief.svg
coverAlt: "Diagram: three volunteers' accounts feed into one debrief, which marks where the accounts differ for a mission lead to review"
tone: "#E8DCC6"
coverFit: fill
externalLinks:
  - "Source on GitHub | https://github.com/wcmalfeld/SAR"
visibility: public
contentStatus: ready
todo:
  - Add a screenshot of the questionnaire with fictional data.
  - Add project background.
---

After a search-and-rescue mission, everyone involved holds a different piece of what happened. SAR Debrief gathers those pieces in one format, with the goal of producing a single, honest account.

## The problem

Building a debrief usually means chasing notes from many people, written in many styles. When two accounts don't match, the difference is easy to lose. In this setting, that difference might be the important part.

## What works today

A mission lead creates a mission and shares a link. Each volunteer fills in the same questionnaire, covering the search area and method, times, weather and terrain, equipment, radio communication, hazards, clues and lessons learned. The app tracks who has submitted and marks the mission ready when everyone has.

## What comes next

The consensus step isn't built yet. The plan is to compare answers question by question and draft one debrief that **flags discrepancies instead of quietly dropping them**. A mission lead would review, edit and approve it.

::: wide
![Diagram: three volunteers' accounts feed into one debrief, which marks where the accounts differ](accounts-to-debrief.svg "The intended flow. A person always has the last word.")
:::

This is an independent project, and no rescue organization is using it.
