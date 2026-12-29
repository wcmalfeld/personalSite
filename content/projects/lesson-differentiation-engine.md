---
title: Lesson Differentiation Engine
shortDescription: Describe a learning objective and a student, and get three genuinely different lessons, each with the reasoning behind it.
problem: Every teacher knows differentiation works. What's missing is the time to write a different lesson for each student.
solution: A prototype that uses Claude to draft three structurally different lessons from one objective and one student profile.
role: Concept, design and development
status: experiment
statusNote: Working prototype
projectType: experiment
categories: [AI & Automation, Education, Software]
technologies: [HTML, CSS & JavaScript, Claude API]
featured: true
order: 5
coverImage: prototype.webp
coverAlt: The Lesson Differentiation Engine, with a subject, learning objective and student profile on the left and space for three generated lessons on the right
tone: "#E9B65C"
externalLinks:
  - "Source and write-up on GitHub | https://github.com/wcmalfeld/Lesson-Differentiation"
visibility: public
contentStatus: ready
todo:
  - Add a screenshot of three generated lessons.
  - Add a demo link if there is one.
---

A tool that takes a math or physics objective and a student profile, then uses Claude to generate three meaningfully different lessons, each with the learning-science reasoning behind it.

## The problem

There is no average student in the room. Every teacher knows that already. But writing one truly different version of a lesson can take longer than writing the original, so most of us differentiate by instinct, for one or two students at a time.

## How it works

You set an objective, pick or describe a student, and choose how long they can comfortably focus. The engine drafts three pathways to the same standard. Each has a margin note explaining why it might suit that student.

::: wide
![The prototype's input panel: math or physics, a learning objective, sample student profiles, and attention load](prototype.webp "The input side of the prototype. The sample students are composites, not real people.")
:::

For a downhill racer who loses track of multi-step algebra, one pathway moves each step onto a physical card. Another turns the system of equations into a question he already cares about: where does one rider catch another?

## What I wanted to learn

Whether AI could do the first draft of the *reasoning*, and leave the judgment with the teacher. The teacher still picks, still adapts, and still knows the kid.

It's a prototype. It hasn't been tested in a study, and I don't claim it improves outcomes.

## What I'd build next

- Saving and editing a pathway in a teacher's own library.
- Showing which common approach it avoided for this student, and why.
- Planning for several students in one pass.
