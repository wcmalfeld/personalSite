---
# Copied from willbuilds.ai (content/projects.json). Its stats and "about the business" come from content/pages/clients.json.
title: "Energy Innovations HVAC Workspace"
shortDescription: "A custom workspace for Energy Innovations in Boulder. It follows each house from the architect's plans, through design and testing, to the client's finished package."
summary: "One workspace for home energy and HVAC design projects, from the first plans to the client's finished package."
clientOrOrganization: "Energy Innovations, Boulder, Colorado"
access: "private, by invitation only"
status: live
projectType: client
categories: [Software]
technologies: [React, TypeScript, Python, FastAPI, Supabase (Postgres)]
tags: [hvac, home-energy, field-work, client-portal, small-business]
featured: true
order: 3
coverImage: energy-innovations.jpg
coverAlt: "The Floor Plans tab of the Energy Innovations workspace: a bedroom outlined in orange over an architect's floor plan, with tools for drawing rooms and marking outside walls"
coverCaption: "Drawing rooms over the architect's plans. The project's address and file name are hidden."
externalLinks:
  - "open live project | https://ei.willbuilds.ai"
visibility: public
contentStatus: ready
---

## overview

I built Energy Innovations one private workspace for its projects, from the first plans to the last test. A project starts with the architect's plans. The team draws the rooms over them, builds up a record of the house, and uses that record for load calculations, equipment, ducts, energy studies and site visits. At the end, the client gets a finished package through their own portal.

The workspace is live at ei.willbuilds.ai, by invitation.

## problem

One house produces a lot of paper: plan sets that keep changing, window schedules, load reports, equipment data, duct drawings, site photos and test results. When those live in separate programs, folders and email threads, the same measurements get typed in again and again, and it's hard to tell which work is out of date after the architect sends new plans.

## from plans to rooms

The plans already hold most of what a load calculation needs. The workspace makes it quick to get it out.

- **Draw over the real plans:** set the scale from one written dimension, then outline each room on a grid that snaps to 3 inches.
- **Walls, ceilings and floors:** mark what faces outdoors, a garage or the ground. Lengths and areas come from the outlines.
- **Windows and overhangs:** import them from a spreadsheet, place them on the plan, and send them to the right room.
- **A head start in other software:** download a floor as a true-scale drawing to trace in the company's load calculation program.

## hvac design tools

Cutting-edge tools connect every step of the engineering. The rooms drawn on the plans become a digital record of the house, and the loads, equipment and ducts all build on it.

- **Heating and cooling loads (Manual J):** the app lists what's missing, prepares an entry sheet in the order the calculation program asks for it, and keeps the results.
- **Equipment (Manual S):** compare candidates side by side against the home's loads, using the manufacturer's published data. The app shows which capacities were published for those exact conditions and which were worked out between published points.
- **Ducts (Manual D):** draw ducts and outlets over the plans, and see the air each room needs beside what its outlets deliver.
- **Energy studies:** compare the house as it is with options such as better windows.
- **Changes carry through:** when the plans, loads or equipment change, the designs that rest on them are marked for another look.

::: wide
![Two rooms outlined over an architect's floor plan in the Energy Innovations workspace: a master bedroom in blue and a master bath in orange, on a fine blue grid](energy-innovations-rooms.jpg "Rooms traced over the architect's plans, ready to go into the record of the house.")
:::

## work in the field

Technicians fill in surveys, inspections and tests on a phone or tablet, with photos, even without a connection. Everything is sent when they're back online, and a reviewer decides what goes into the building record.

## review and deliver

- **Checks before approval:** the app looks for missing, conflicting and outdated information across the whole project.
- **Packages that stay put:** each finished package is a numbered revision that can't change afterwards.
- **A client portal:** clients, architects and builders open what they've been given, answer questions and send files. They see nothing else.

## built on trust

- **No guesses.** A value nobody knows stays "Not known", and is never counted as zero.
- **Every number has a source.** The app keeps where a value came from and who verified it.
- **New plans raise a flag.** When plans or values change, the work that depends on them is marked for another look.
- **People decide.** The app doesn't size ducts, choose equipment or declare that something meets code. The engineering stays with the team and the programs they trust.
